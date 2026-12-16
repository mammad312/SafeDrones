"""Database setup. Owner: Dev 3. (Ready — normally no changes needed.)"""
from typing import Iterator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

DATABASE_URL = "sqlite:///./safedrones.db"

# check_same_thread=False: SQLite is used from the API and from the simulation task
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


class Base(DeclarativeBase):
    pass


def get_db() -> Iterator[Session]:
    """FastAPI dependency: one DB session per HTTP request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
