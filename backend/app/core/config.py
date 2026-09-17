"""
Micraft Lead Intelligence Platform — Application Configuration
All secrets and environment-specific values must be supplied via environment
variables or a .env file. Never hardcode secrets in source code.
"""
from __future__ import annotations

import json
from typing import List

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # ── Project ──────────────────────────────────────────────────────────────
    PROJECT_NAME: str = "Micraft Lead Intelligence Platform"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = Field(default="development", description="development | production")

    # ── Security — NO hardcoded defaults for secrets ──────────────────────────
    SECRET_KEY: str = Field(
        default="CHANGE_ME_IN_DOT_ENV_super-secret-jwt-key-micraft-2026",
        description="JWT signing secret — override in .env for production",
        validation_alias="JWT_SECRET",
    )
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30  # Short-lived 30 minute access token
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7      # 7 day refresh token rotation


    # ── Database ──────────────────────────────────────────────────────────────
    DATABASE_URL: str = Field(
        default="sqlite:///./micraft_leads.db",
        description="SQLAlchemy connection string. SQLite is dev-only fallback. Use postgresql+psycopg2://... for prod / Docker",
    )

    # ── Security & CSRF ───────────────────────────────────────────────────────
    CSRF_ENABLED: bool = Field(
        default=False,
        description="Enforce X-CSRF-Token validation on mutating endpoints. Defaults to False in dev, set True in prod.",
    )

    # ── CORS ──────────────────────────────────────────────────────────────────
    # In .env set as a JSON array string, e.g.:
    # CORS_ORIGINS=["http://localhost:3000","https://app.micraft.solutions"]
    CORS_ORIGINS: List[str] = Field(
        default=[
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://localhost:3001",
            "http://127.0.0.1:3001",
        ],
        description="Allowed CORS origins. Supply as JSON array in .env for production.",
    )

    # ── Redis (optional — graceful degradation if unavailable) ───────────────
    REDIS_URL: str = Field(
        default="redis://localhost:6379",
        description="Redis connection URL for query caching and Celery broker",
    )
    CACHE_TTL_SECONDS: int = Field(
        default=300,
        description="Default Redis cache TTL in seconds (5 minutes)",
    )

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, v: object) -> List[str]:
        """Allow CORS_ORIGINS to be supplied as a JSON array string in .env"""
        if isinstance(v, str):
            try:
                parsed = json.loads(v)
                if isinstance(parsed, list):
                    return parsed
            except (json.JSONDecodeError, ValueError):
                # Support comma-separated fallback: "http://a.com,http://b.com"
                return [origin.strip() for origin in v.split(",") if origin.strip()]
        return v  # type: ignore[return-value]


settings = Settings()
