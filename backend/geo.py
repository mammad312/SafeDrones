"""Geometry + nearest drone. Owner: Dev 3. Spec: section 8.
Jira: US3 'Nearest-drone algorithm (haversine)'."""
from math import asin, cos, radians, sin, sqrt

from sqlalchemy.orm import Session

from models import Drone

EARTH_RADIUS_M = 6_371_000


def haversine_m(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Distance between two points in metres."""
    p1, p2 = radians(lat1), radians(lat2)
    dp, dl = radians(lat2 - lat1), radians(lng2 - lng1)
    a = sin(dp / 2) ** 2 + cos(p1) * cos(p2) * sin(dl / 2) ** 2
    return 2 * EARTH_RADIUS_M * asin(sqrt(a))


def move_towards(lat: float, lng: float, target_lat: float, target_lng: float,
                 step_m: float) -> tuple[float, float]:
    """Return a new (lat, lng) moved step_m metres towards the target.
    If the target is closer than step_m, return the target itself."""
    remaining = haversine_m(lat, lng, target_lat, target_lng)
    if remaining <= step_m:
        return target_lat, target_lng
    fraction = step_m / remaining
    return lat + (target_lat - lat) * fraction, lng + (target_lng - lng) * fraction


def find_nearest_available_drone(db: Session, lat: float, lng: float) -> Drone | None:
    """Closest drone with status 'available', or None if all are busy."""
    drones = db.query(Drone).filter(Drone.status == "available").all()
    return min(drones, key=lambda d: haversine_m(lat, lng, d.lat, d.lng), default=None)
