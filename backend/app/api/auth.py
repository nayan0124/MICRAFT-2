from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Response, Request, status, Cookie
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    verify_password, create_access_token, create_refresh_token,
    decode_access_token, hash_token
)
from app.core.rate_limiter import rate_limit_request
from app.core.csrf import generate_csrf_token
from app.models.user import User, UserRole
from app.schemas.user import (
    UserResponse, Token, LoginRequest, RefreshTokenRequest, UserRoleUpdate
)
from app.services.audit_service import log_audit_event

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    """FastAPI dependency to resolve and authenticate the current user from Bearer JWT."""
    payload = decode_access_token(token)
    if not payload or payload.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token payload")

    if str(user_id).isdigit():
        user = db.query(User).filter(User.id == int(user_id)).first()
    else:
        user = db.query(User).filter(User.email == str(user_id)).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User account not found")
    return user


def require_role(*allowed_roles: UserRole):
    """
    Shared FastAPI dependency factory enforcing Role-Based Access Control (RBAC) server-side.
    Raises HTTP 403 Forbidden if current_user.role is not in allowed_roles.
    """
    def role_checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_roles:
            allowed_str = ", ".join([r.value for r in allowed_roles])
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied: Required role [{allowed_str}], but user has role '{current_user.role.value}'"
            )
        return current_user
    return role_checker


# Shortcuts for common role combinations
require_admin = require_role(UserRole.ADMIN)
require_sales = require_role(UserRole.ADMIN, UserRole.SALES_OWNER)


def check_lead_access(company, user: User, allow_unassigned: bool = True) -> None:
    """
    Enforces server-side ownership access control for leads.
    - Admin: full access to all leads.
    - Sales Owner: allowed only if company.sales_owner_id == user.id OR (allow_unassigned and company.sales_owner_id is None).
    Raises HTTP 403 Forbidden otherwise.
    """
    if user.role == UserRole.ADMIN:
        return

    if company.sales_owner_id == user.id:
        return

    if allow_unassigned and company.sales_owner_id is None:
        return

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Access denied: You do not have permission to view or modify this lead because it is assigned to another sales owner."
    )


def apply_lead_scope(query, user: User, owner_scope: Optional[str] = None):
    """
    Applies role-based filtering to SQLAlchemy queries for Company / Lead records.
    - Admin:
      * owner_scope == "unassigned" -> only unassigned leads
      * owner_scope == "my" -> only admin's assigned leads
      * owner_scope == "<user_id>" -> only leads assigned to user_id
      * default -> all leads
    - Sales Owner:
      * owner_scope == "unassigned" -> only unassigned leads
      * default -> only leads where sales_owner_id == user.id
    """
    from app.models.company import Company

    if user.role == UserRole.ADMIN:
        if owner_scope == "unassigned":
            return query.filter(Company.sales_owner_id.is_(None))
        elif owner_scope == "my":
            return query.filter(Company.sales_owner_id == user.id)
        elif owner_scope and owner_scope.isdigit():
            return query.filter(Company.sales_owner_id == int(owner_scope))
        return query

    # Sales Owner
    if owner_scope == "unassigned":
        return query.filter(Company.sales_owner_id.is_(None))

    return query.filter(Company.sales_owner_id == user.id)


@router.post("/login", response_model=Token)
def login(
    login_data: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    """
    Authenticate user, enforce rate limits, handle account lockout after failed attempts,
    issue Access Token + Refresh Token, and set httpOnly cookie.
    """
    # 1. Rate Limiting (5 login requests per minute per IP)
    rate_limit_request(request, max_requests=5, window_seconds=60, endpoint_name="/api/v1/auth/login")

    client_ip = request.client.host if request.client else "127.0.0.1"
    user = db.query(User).filter(User.email == login_data.email.strip().lower()).first()

    # 2. Check Account Lockout
    if user and user.locked_until:
        if datetime.utcnow() < user.locked_until:
            wait_seconds = int((user.locked_until - datetime.utcnow()).total_seconds())
            log_audit_event(
                db=db,
                action="LOGIN_BLOCKED_LOCKED",
                user=user,
                ip_address=client_ip,
                status_code=429,
                details={"reason": "Account temporarily locked", "wait_seconds": wait_seconds}
            )
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Account is temporarily locked due to repeated failed login attempts. Please try again in {wait_seconds} seconds.",
                headers={"Retry-After": str(wait_seconds)}
            )
        else:
            # Lockout period expired
            user.locked_until = None
            user.failed_login_attempts = 0
            db.commit()

    # 3. Verify Credentials
    if not user or not verify_password(login_data.password, user.hashed_password):
        if user:
            user.failed_login_attempts += 1
            if user.failed_login_attempts >= 5:
                user.locked_until = datetime.utcnow() + timedelta(minutes=15)
                db.commit()
                log_audit_event(
                    db=db,
                    action="ACCOUNT_LOCKED",
                    user=user,
                    ip_address=client_ip,
                    status_code=429,
                    details={"reason": "5 failed login attempts limit reached"}
                )
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Account locked for 15 minutes due to 5 consecutive failed login attempts.",
                    headers={"Retry-After": "900"}
                )
            db.commit()

        log_audit_event(
            db=db,
            action="LOGIN_FAILED",
            user_email=login_data.email,
            ip_address=client_ip,
            status_code=401,
            details={"reason": "Invalid credentials"}
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )

    # 4. Successful Authentication — Reset Lockout State
    user.failed_login_attempts = 0
    user.locked_until = None

    # 5. Create Tokens & Perform Refresh Token Rotation
    access_token = create_access_token(subject=user.id, role=user.role.value)
    refresh_token = create_refresh_token(subject=user.id, role=user.role.value)

    # Save hashed refresh token in DB for single-use rotation verification
    user.refresh_token_hash = hash_token(refresh_token)
    db.commit()

    # Set httpOnly cookie for refresh token
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=False,  # Set True in production HTTPS
        samesite="lax",
        max_age=7 * 24 * 3600
    )

    log_audit_event(
        db=db,
        action="LOGIN_SUCCESS",
        user=user,
        ip_address=client_ip,
        status_code=200,
        details={"email": user.email, "role": user.role.value}
    )

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": user,
        "csrf_token": generate_csrf_token(user.id),
    }


@router.post("/refresh", response_model=Token)
def refresh_token(
    refresh_req: Optional[RefreshTokenRequest] = None,
    request: Request = None,
    response: Response = None,
    refresh_token_cookie: Optional[str] = Cookie(None, alias="refresh_token"),
    db: Session = Depends(get_db)
):
    """
    Refresh Token Rotation: Verifies refresh token, invalidates old token, and issues a NEW token pair.
    Prevents token replay attacks.
    """
    token_str = (refresh_req.refresh_token if refresh_req and refresh_req.refresh_token else None) or refresh_token_cookie
    if not token_str:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token missing from request body or cookie"
        )

    payload = decode_access_token(token_str)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired refresh token")

    user_id = payload.get("sub")
    user = db.query(User).filter(User.id == int(user_id)).first() if user_id else None
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User account not found")

    # Verify token rotation: token hash MUST match stored DB hash
    incoming_hash = hash_token(token_str)
    if not user.refresh_token_hash or user.refresh_token_hash != incoming_hash:
        # Token reuse or stolen token detected — invalidate all user refresh tokens!
        user.refresh_token_hash = None
        db.commit()
        log_audit_event(
            db=db,
            action="REFRESH_TOKEN_REPLAY_DETECTED",
            user=user,
            status_code=401,
            details={"warning": "Possible token reuse or replay attack"}
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token expired or already used. Please log in again."
        )

    # Issue NEW token pair (Rotation)
    new_access_token = create_access_token(subject=user.id, role=user.role.value)
    new_refresh_token = create_refresh_token(subject=user.id, role=user.role.value)

    user.refresh_token_hash = hash_token(new_refresh_token)
    db.commit()

    if response:
        response.set_cookie(
            key="refresh_token",
            value=new_refresh_token,
            httponly=True,
            secure=False,
            samesite="lax",
            max_age=7 * 24 * 3600
        )

    return {
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer",
        "user": user
    }


@router.post("/logout")
def logout(
    response: Response,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Logs out user, invalidates refresh token in DB, and clears cookie."""
    current_user.refresh_token_hash = None
    db.commit()

    response.delete_cookie(key="refresh_token")
    log_audit_event(db=db, action="LOGOUT", user=current_user, status_code=200)
    return {"message": "Successfully logged out"}


@router.get("/me", response_model=UserResponse)
def read_current_user(current_user: User = Depends(get_current_user)):
    """Returns authenticated current user profile."""
    return current_user


# ─── User Management Endpoints (Admin-Only) ─────────────────────────────────

@router.get("/users", response_model=List[UserResponse])
def list_users(
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin)
):
    """List all platform users (Admin-only)."""
    return db.query(User).all()


@router.put("/users/{user_id}/role", response_model=UserResponse)
def update_user_role(
    user_id: int,
    role_update: UserRoleUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin)
):
    """Update a user's role (Admin-only)."""
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target user not found")

    old_role = target_user.role.value
    target_user.role = role_update.role
    db.commit()

    log_audit_event(
        db=db,
        action="USER_ROLE_CHANGED",
        user=admin_user,
        resource_type="user",
        resource_id=str(user_id),
        details={"target_email": target_user.email, "old_role": old_role, "new_role": role_update.role.value}
    )
    return target_user

