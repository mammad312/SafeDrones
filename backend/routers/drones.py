"""/api/drones. Owner: Dev 2. Jira: US7 BE."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models import Drone
from schemas import DroneOut

router = APIRouter(prefix="/api/drones", tags=["drones"])


@router.get("", response_model=list[DroneOut])
def list_drones(db: Session = Depends(get_db)):
    # Ready as an example of how an endpoint looks.
    return db.query(Drone).order_by(Drone.id).all()
