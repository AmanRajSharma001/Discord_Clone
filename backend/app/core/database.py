import logging
import re
from urllib.parse import quote_plus

from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import (
    DB_NAME,
    HOST,
    PASSWORD,
    PORT,
    USERNAME,
)

logger = logging.getLogger(__name__)


def _build_db_url(database_name: str) -> str:
    encoded_user = quote_plus(USERNAME or "")
    encoded_password = quote_plus(PASSWORD or "")
    return f"postgresql+psycopg2://{encoded_user}:{encoded_password}@{HOST}:{PORT}/{database_name}"


def _ensure_database_exist() -> None:
    if not USERNAME or not HOST or not PORT or not DB_NAME:
        logger.warning("Database environment variables are incomplete; skipping database existence check.")
        return

    if not re.fullmatch(r"[A-Za-z0-9_]+", DB_NAME):
        logger.warning("Configured DB_NAME contains unexpected characters; skipping auto-create.")
        return

    temp_engine = None
    try:
        temp_engine = create_engine(
            _build_db_url("postgres"),
            connect_args={"connect_timeout": 5},
        )
        with temp_engine.connect() as conn:
            conn.execution_options(isolation_level="AUTOCOMMIT")
            result = conn.execute(
                text("SELECT 1 FROM pg_database WHERE datname = :db_name"),
                {"db_name": DB_NAME},
            )
            exists = result.scalar()
            if not exists:
                conn.execute(text(f'CREATE DATABASE "{DB_NAME}"'))
    except SQLAlchemyError as exc:
        logger.warning("Could not verify/create database on startup: %s", type(exc).__name__)
    finally:
        if temp_engine is not None:
            temp_engine.dispose()


_ensure_database_exist()

engine = create_engine(
    _build_db_url(DB_NAME),
    pool_pre_ping=True,
    connect_args={"connect_timeout": 5},
)


class Base(DeclarativeBase):
    pass


SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_database_connection() -> tuple[bool, str]:
    """Safely verify PostgreSQL connectivity without exposing credentials or internals."""
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True, "connected"
    except SQLAlchemyError:
        return False, "disconnected"
    except Exception:
        return False, "disconnected"
