"""Geometry + nearest drone. Owner: Dev 3. Spec: section 8.
Jira: US3 'Nearest-drone algorithm (haversine)'."""
from sqlalchemy.orm import Session

from models import Drone


def haversine_m(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Distance between two points in metres."""
    # TODO (Dev 3): implement haversine (formula in TECHNICAL_PLAN.md section 8)
    raise NotImplementedError


def move_towards(lat: float, lng: float, target_lat: float, target_lng: float,
                 step_m: float) -> tuple[float, float]:
    """Return a new (lat, lng) moved step_m metres towards the target.
    If the target is closer than step_m, return the target itself."""
    # TODO (Dev 3): linear interpolation by fraction = step_m / remaining_distance
    raise NotImplementedError


def find_nearest_available_drone(db: Session, lat: float, lng: float) -> Drone | None:
    """Closest drone with status 'available', or None if all are busy."""
    # TODO (Dev 3): query available drones, return the one with smallest haversine_m
    raise NotImplementedError
