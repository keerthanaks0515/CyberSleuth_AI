import os
from typing import List

# Default configurations with environment variable overrides
APP_NAME: str = os.getenv("APP_NAME", "CyberSleuth AI")
APP_ENV: str = os.getenv("APP_ENV", "development")
DEBUG: bool = os.getenv("DEBUG", "True").lower() in ("true", "1", "yes")
HOST: str = os.getenv("HOST", "127.0.0.1")
PORT: int = int(os.getenv("PORT", "8000"))

# Allowed CORS origins for the frontend
CORS_ORIGINS: List[str] = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000").split(",")
    if origin.strip()
]

# Database URL (SQLite default, PostgreSQL ready)
DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./cybersleuth.db")

# Security and file validation constraints
MAX_UPLOAD_SIZE_MB: int = int(os.getenv("MAX_UPLOAD_SIZE_MB", "25"))
MAX_UPLOAD_BYTES: int = MAX_UPLOAD_SIZE_MB * 1024 * 1024
