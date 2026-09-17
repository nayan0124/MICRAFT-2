"""
Micraft Lead Intelligence Platform — System User Seed Service (Zero Mock Data)
=============================================================================

Production-Real Zero-Mock Mode:
All synthetic, fixture, and seed companies have been removed per Phase 1 Kill Switch.
The platform operates exclusively on real leads discovered via the Autonomous AI Discovery
Engine or created via real API integrations.

This module only ensures that core administrative and sales owner accounts exist
for authentication, with verified production domains (@micraft.solutions).
"""

from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models.user import User, UserRole
from app.core.security import get_password_hash


def seed_db(db: Session) -> None:
    """
    Seed required system users on startup (idempotent).
    Zero companies are seeded — database starts completely empty for production reality.
    """
    _seed_users(db)


def _seed_users(db: Session) -> None:
    """Create platform admin and sales owner accounts if they don't exist."""
    users_to_create = [
        {
            "email": "admin@micraft.solutions",
            "password": "Micraft2026!Admin",
            "full_name": "Platform Admin",
            "role": UserRole.ADMIN,
        },
        {
            "email": "sales@micraft.solutions",
            "password": "Micraft2026!Sales",
            "full_name": "Alex Vance",
            "role": UserRole.SALES_OWNER,
        },
        {
            "email": "sarah.sales@micraft.solutions",
            "password": "Micraft2026!Sales",
            "full_name": "Sarah Chen",
            "role": UserRole.SALES_OWNER,
        },
    ]

    for u in users_to_create:
        exists = db.query(User).filter(User.email == u["email"]).first()
        if not exists:
            db.add(User(
                email=u["email"],
                hashed_password=get_password_hash(u["password"]),
                full_name=u["full_name"],
                role=u["role"],
            ))
    db.commit()


def generate_expanded_companies():
    """
    DEPRECATED — Zero-mock policy.
    Returns empty list — real data is populated only by the Autonomous AI Discovery Engine.
    """
    return []
