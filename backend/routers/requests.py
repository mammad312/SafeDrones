"""/api/requests. Owner: Dev 2. Spec: sections 6-7.
Jira: US1 BE, US2 validation, US3 lock/release, US4 GET, US5 statuses, US6 BE, US7 BE, US9 BE."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from auth import get_current_user_optional
from database import get_db
from geo import find_nearest_available_drone
from models import KIT_TYPES, EmergencyRequest, User
from schemas import RequestCreate, RequestOut
from simulation import eta_seconds

router = APIRouter(prefix="/api/requests", tags=["requests"])


def to_out(req: EmergencyRequest) -> RequestOut:
    """Converts a DB row into the API shape (adds eta_seconds). Ready."""
    out = RequestOut.model_validate(req)
    out.eta_seconds = eta_seconds(req, req.drone)
    return out


@router.post("", response_model=RequestOut, status_code=201)
def create_request(data: RequestCreate,
                   db: Session = Depends(get_db),
                   user: User | None = Depends(get_current_user_optional)):
    # TODO (Dev 2):
    #   1. validate lat/lng ranges and kit_type in KIT_TYPES -> 400
    #   2. save EmergencyRequest(status="Created", user_id=user.id if user else None)
    #   3. drone = find_nearest_available_drone(db, lat, lng)
    #      - None -> status "NoDrone", commit, raise 409 "No available drones. Please try again shortly."
    #      - else -> drone.status="busy", req.drone_id=drone.id, req.status="Assigned"
    #   4. commit, refresh, return to_out(req)
    raise HTTPException(501, "Not implemented yet (Dev 2)")


@router.get("", response_model=list[RequestOut])
def list_requests(db: Session = Depends(get_db)):
    # TODO (Dev 2): all requests, newest first, each through to_out()
    return []


@router.get("/{request_id}", response_model=RequestOut)
def get_request(request_id: int, db: Session = Depends(get_db)):
    # TODO (Dev 2): 404 "Request not found" if missing; return to_out(req)
    raise HTTPException(501, "Not implemented yet (Dev 2)")


@router.patch("/{request_id}/cancel", response_model=RequestOut)
def cancel_request(request_id: int, db: Session = Depends(get_db)):
    # TODO (Dev 2): 404 if missing; 409 "Only Assigned or En route requests can be cancelled."
    #               status "Cancelled"; drone.status = "available"; commit; return to_out(req)
    raise HTTPException(501, "Not implemented yet (Dev 2)")
