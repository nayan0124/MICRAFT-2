from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime
from app.models.user import UserRole

class UserBase(BaseModel):
    model_config = ConfigDict(extra="forbid")
    email: EmailStr
    full_name: str
    role: UserRole = UserRole.SALES_OWNER

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    model_config = ConfigDict(from_attributes=True, extra="forbid")
    id: int
    created_at: datetime

class Token(BaseModel):
    model_config = ConfigDict(extra="forbid")
    access_token: str
    refresh_token: Optional[str] = None
    token_type: str = "bearer"
    user: UserResponse
    # CSRF token for use as X-CSRF-Token header on all mutating requests.
    # Rotate this token by re-authenticating. See app/core/csrf.py for details.
    csrf_token: Optional[str] = None

class LoginRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    email: str
    password: str

class RefreshTokenRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    refresh_token: Optional[str] = None

class UserRoleUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    role: UserRole

