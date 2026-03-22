from __future__ import annotations
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # --- アプリ基本設定 ---
    APP_NAME: str = "OneRise Core (ORC)"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = False

    # --- データベース ---
    DATABASE_URL: str = "postgresql+asyncpg://orc_user:orc_password@localhost:5432/orc_db"

    # --- セキュリティ ---
    SECRET_KEY: str = "change-this-in-production-with-openssl-rand-hex-32"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24時間

    # --- CORS ---
    ALLOWED_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:8501", "http://localhost:5173", "http://localhost:5174"]

    # --- Google Sheets (アンケートフォーム) ---
    GOOGLE_SHEET_ID: str = "1AWakQC-iw9RTMJTrg9lN-lvVvEvF6CM_eb5QLNVwqqc"
    GOOGLE_SHEET_GID: str = "59995853"

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    return Settings()
