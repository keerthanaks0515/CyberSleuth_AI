"""
CyberSleuth AI - Database Engine & Session Factory
Defaults to SQLite for zero-setup local use; switch to PostgreSQL via DATABASE_URL in .env
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core import config

# SQLite needs check_same_thread=False for FastAPI's async request handling
connect_args = {"check_same_thread": False} if "sqlite" in config.DATABASE_URL else {}

engine = create_engine(
    config.DATABASE_URL,
    connect_args=connect_args,
    echo=False
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """FastAPI dependency — yields a DB session and ensures it is closed after use."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Creates all tables defined on Base (called once at app startup)."""
    # Import here to ensure all models are registered before create_all
    from app.models import database_models  # noqa: F401
    Base.metadata.create_all(bind=engine)
