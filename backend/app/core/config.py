import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Micraft Lead Intelligence Platform"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-jwt-key-micraft-2026-b2b-sales-intelligence")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 # 24 hours for dev ease
    
    # SQLite fallback if postgres is not provided
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./micraft_leads.db")

    class Config:
        case_sensitive = True

settings = Settings()
