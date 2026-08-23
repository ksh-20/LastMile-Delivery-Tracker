import os
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "Last-Mile Delivery Tracker"
    API_V1_STR: str = "/api"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-key-lastmile-production-jwt-2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Database: Supports SQLite for local run or PostgreSQL via DATABASE_URL on Render / Production
    DATABASE_URL: Optional[str] = "sqlite:///./lastmile.db"

    # SMTP Configuration for Gmail
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: Optional[str] = ""
    SMTP_PASSWORD: Optional[str] = ""
    SMTP_FROM_EMAIL: Optional[str] = "notifications@lastmiletracker.com"
    SMTP_FROM_NAME: str = "Last-Mile Express"
    ENABLE_EMAIL_NOTIFICATIONS: bool = True

    # Front-end URL for links in email notifications
    FRONTEND_URL: str = "http://localhost:5173"

    @property
    def sync_database_url(self) -> str:
        url = self.DATABASE_URL or os.getenv("DATABASE_URL") or "sqlite:///./lastmile.db"
        if url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql://", 1)
        return url

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()