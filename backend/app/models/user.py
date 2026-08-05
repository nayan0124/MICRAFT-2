import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, Enum
from app.core.database import Base

class UserRole(str, enum.Enum):
    ADMIN = "Admin"
    SALES_OWNER = "Sales Owner"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(Enum(UserRole), default=UserRole.SALES_OWNER, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
