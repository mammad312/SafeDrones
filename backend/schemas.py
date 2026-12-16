"""Pydantic models = the API contract. Owner: Dev 2. Spec: section 6.
Ready — DO NOT rename fields (the frontend depends on them)."""
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class RequestCreate(BaseModel):
    lat: float
    lng: float
    kit_type: str


class DroneShort(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    lat: float
    lng: float


class DroneOut(DroneShort):
    status: str
    battery: int


class RequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    status: str
    kit_type: str
    lat: float
    lng: float
    drone: DroneShort | None = None
    eta_seconds: int | None = None
    created_at: datetime
    delivered_at: datetime | None = None


class UserCreate(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
