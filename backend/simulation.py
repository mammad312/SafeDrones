"""Simulated drone flight. Owner: Dev 3. Spec: sections 7-8.
Jira: US4 'Drone flight simulation (background task)'."""
import asyncio

from database import SessionLocal
from models import Drone, EmergencyRequest

SPEED_MPS = 150  # accelerated for the demo — mention this in the report


def eta_seconds(req: EmergencyRequest, drone: Drone | None) -> int | None:
    """Seconds until the drone reaches the user. None if no active drone."""
    # TODO (Dev 3): if req.status not in ("Assigned", "En route") or drone is None -> None
    #               else round(haversine_m(drone -> user) / SPEED_MPS)
    return None


def tick() -> None:
    """One simulation step (called once per second)."""
    db = SessionLocal()
    try:
        # TODO (Dev 3): for each request with status "Assigned" or "En route":
        #   1. "Assigned" -> "En route"
        #   2. move its drone with move_towards(..., SPEED_MPS)
        #   3. battery -= 1 per km flown (min 0)
        #   4. if arrived: drone on user, request "Delivered" + delivered_at, drone "available"
        #   db.commit()
        pass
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
