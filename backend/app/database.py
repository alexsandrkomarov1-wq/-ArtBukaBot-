from __future__ import annotations

import os
from collections.abc import Generator
from pathlib import Path

from alembic import command
from alembic.config import Config
from alembic.migration import MigrationContext
from alembic.script import ScriptDirectory
from sqlalchemy import create_engine
from sqlalchemy.pool import NullPool
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker


class Base(DeclarativeBase):
    pass


def normalize_database_url(database_url: str | None = None) -> str:
    """Normalize PostgreSQL URLs to the installed psycopg 3 driver."""
    raw = (database_url or os.getenv("DATABASE_URL", "sqlite:///./komarova_core.db")).strip()
    if raw.startswith("postgres://"):
        return "postgresql+psycopg://" + raw[len("postgres://"):]
    if raw.startswith("postgresql://"):
        return "postgresql+psycopg://" + raw[len("postgresql://"):]
    return raw


def build_engine(database_url: str | None = None) -> Engine:
    url = normalize_database_url(database_url)
    options: dict = {"pool_pre_ping": True}
    if url.startswith("sqlite"):
        options["connect_args"] = {"check_same_thread": False}
    elif url.startswith("postgresql"):
        # Neon serverless endpoints are short-lived; avoid idle pooled sockets.
        if url.startswith("postgresql://"):
            url = url.replace("postgresql://", "postgresql+psycopg://", 1)
        options["poolclass"] = NullPool
        options["connect_args"] = {"connect_timeout": 10}
    return create_engine(url, **options)


def build_session_factory(engine: Engine):
    return sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)


def run_migrations(engine: Engine) -> None:
    project_root = Path(__file__).resolve().parents[2]
    config = Config(str(project_root / "alembic.ini"))
    # Both Alembic paths must be absolute: services may start outside the repo root.
    config.set_main_option("script_location", str(project_root / "backend" / "migrations"))
    config.set_main_option("prepend_sys_path", str(project_root))
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        command.upgrade(config, "head")



def verify_migrations_current(engine: Engine) -> None:
    """Fail fast when the database is not at the code's migration head."""
    project_root = Path(__file__).resolve().parents[2]
    config = Config(str(project_root / "alembic.ini"))
    config.set_main_option("script_location", str(project_root / "backend" / "migrations"))
    config.set_main_option("prepend_sys_path", str(project_root))
    expected_revision = ScriptDirectory.from_config(config).get_current_head()
    with engine.connect() as connection:
        current_revision = MigrationContext.configure(connection).get_current_revision()
    if current_revision != expected_revision:
        raise RuntimeError(
            "Database schema is not at the current migration head. "
            "Run 'python -m backend.app.migrate' once before starting API workers."
        )


def session_dependency(factory) -> Generator[Session, None, None]:
    session = factory()
    try:
        yield session
    finally:
        session.close()
