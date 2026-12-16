"""SQLAlchemy tables. Owner: Dev 3. Spec: TECHNICAL_PLAN.md section 5.
Ready — change only after agreeing in the group."""
from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base

KIT_TYPES = ["General", "Burns", "Allergy", "Bleeding"]
STATUSES = ["Created", "Assigned", "En route", "Delivered", "Cancelled", "NoDrone"]
ACTIVE_STATUSES = ["Assigned", "En route"]


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String, unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String)
    role: Mapped[str] = mapped_column(String, default="user")  # "user" | "operator"
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.now)


class Drone(Base):
    __tablename__ = "drones"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String)
    lat: Mapped[float] = mapped_column(Float)
    lng: Mapped[float] = mapped_column(Float)
    status: Mapped[str] = mapped_column(String, default="available")  # "available" | "busy"
    battery: Mapped[int] = mapped_column(Integer, default=100)


class EmergencyRequest(Base):
    # Named EmergencyRequest (not Request) to avoid a clash with fastapi.Request
    __tablename__ = "requests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    lat: Mapped[float] = mapped_column(Float)
    lng: Mapped[float] = mapped_column(Float)
    kit_type: Mapped[str] = mapped_column(String)
    status: Mapped[str] = mapped_column(String, default="Created")
    drone_id: Mapped[int | None] = mapped_column(ForeignKey("drones.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.now)
    delivered_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    drone: Mapped[Drone | None] = relationship()
