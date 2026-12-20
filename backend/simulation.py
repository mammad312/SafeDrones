"""Simulated drone flight. Owner: Dev 3. Spec: sections 7-8.
Jira: US4 'Drone flight simulation (background task)'."""
import asyncio
from datetime import datetime

from database import SessionLocal
from geo import haversine_m, move_towards
from models import ACTIVE_STATUSES, Drone, EmergencyRequest

SPEED_MPS = 150  # accelerated for the demo — mention this in the report

# Metres each drone has flown since its battery last dropped: {drone_id: metres}.
# One step is only 150 m, so we add steps up until they reach a full km.
_metres_flown: dict[int, float] = {}


def eta_seconds(req: EmergencyRequest, drone: Drone | None) -> int | None:
    """Seconds until the drone reaches the user. None if no active drone."""
    if drone is None or req.status not in ACTIVE_STATUSES:
        return None
    return round(haversine_m(drone.lat, drone.lng, req.lat, req.lng) / SPEED_MPS)


def _use_battery(drone: Drone, metres: float) -> None:
    """Battery drops by 1 for every full km flown, never below 0."""
    total = _metres_flown.get(drone.id, 0.0) + metres
    full_km = int(total // 1000)
    drone.battery = max(0, drone.battery - full_km)
    _metres_flown[drone.id] = total - full_km * 1000


def tick() -> None:
    """One simulation step (called once per second)."""
    db = SessionLocal()
    try:
        active = (
            db.query(EmergencyRequest)
            .filter(EmergencyRequest.status.in_(ACTIVE_STATUSES))
            .all()
        )
        for req in active:
            drone = req.drone
            if drone is None:
                continue

            if req.status == "Assigned":
                req.status = "En route"

            remaining = haversine_m(drone.lat, drone.lng, req.lat, req.lng)
            drone.lat, drone.lng = move_towards(
                drone.lat, drone.lng, req.lat, req.lng, SPEED_MPS
            )
            _use_battery(drone, min(remaining, SPEED_MPS))

            if remaining <= SPEED_MPS:  # arrived
                req.status = "Delivered"
                req.delivered_at = datetime.now()
                drone.status = "available"
        db.commit()
    finally:
        db.close()


async def simulation_loop() -> None:
    """Started once in main.py on startup. Ready — do not change."""
    while True:
        try:
            tick()
        except Exception as exc:  # never let the loop die during the demo
            print(f"[simulation] error: {exc}")
        await asyncio.sleep(1)
