"""/api/requests. Owner: Dev 2. Spec: sections 6-7.
Jira: US1 BE, US2 validation, US3 lock/release, US4 GET, US5 statuses, US6 BE, US7 BE, US9 BE."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from auth import get_current_user_optional
from database import get_db
from geo import find_nearest_available_drone
from models import ACTIVE_STATUSES, KIT_TYPES, EmergencyRequest, User
from schemas import RequestCreate, RequestOut
from simulation import eta_seconds

router = APIRouter(prefix="/api/requests", tags=["requests"])


def to_out(req: EmergencyRequest) -> RequestOut:
    """Converts a DB row into the API shape (adds eta_seconds). Ready."""
    out = RequestOut.model_validate(req)
    out.eta_seconds = eta_seconds(req, req.drone)
    return out


def _get_request_or_404(db: Session, request_id: int) -> EmergencyRequest:
    req = (
        db.query(EmergencyRequest)
        .options(joinedload(EmergencyRequest.drone))
        .filter(EmergencyRequest.id == request_id)
        .first()
    )
    if req is None:
        raise HTTPException(status_code=404, detail="Request not found")
    return req


@router.post("", response_model=RequestOut, status_code=201)
def create_request(data: RequestCreate,
                   db: Session = Depends(get_db),
                   user: User | None = Depends(get_current_user_optional)):
    if not (-90 <= data.lat <= 90) or not (-180 <= data.lng <= 180):
        raise HTTPException(
            status_code=400,
            detail="Invalid coordinates: lat must be between -90 and 90, lng between -180 and 180.",
        )
    if data.kit_type not in KIT_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid kit_type. Allowed values: {', '.join(KIT_TYPES)}.",
        )

    req = EmergencyRequest(
        user_id=user.id if user else None,
        lat=data.lat,
        lng=data.lng,
        kit_type=data.kit_type,
        status="Created",
    )
    db.add(req)

    drone = find_nearest_available_drone(db, data.lat, data.lng)
    if drone is None:
        req.status = "NoDrone"
        db.commit()
        raise HTTPException(
            status_code=409,
            detail="No available drones. Please try again shortly.",
        )

    drone.status = "busy"
    req.drone_id = drone.id
    req.status = "Assigned"
    db.commit()
    db.refresh(req)
    return to_out(req)


@router.get("", response_model=list[RequestOut])
def list_requests(db: Session = Depends(get_db)):
    requests = (
        db.query(EmergencyRequest)
        .options(joinedload(EmergencyRequest.drone))
        .order_by(EmergencyRequest.created_at.desc(), EmergencyRequest.id.desc())
        .all()
    )
    return [to_out(req) for req in requests]


@router.get("/{request_id}", response_model=RequestOut)
def get_request(request_id: int, db: Session = Depends(get_db)):
    req = _get_request_or_404(db, request_id)
    return to_out(req)


@router.patch("/{request_id}/cancel", response_model=RequestOut)
def cancel_request(request_id: int, db: Session = Depends(get_db)):
    req = _get_request_or_404(db, request_id)
    if req.status not in ACTIVE_STATUSES:
        raise HTTPException(
            status_code=409,
            detail="Only Assigned or En route requests can be cancelled.",
        )

    req.status = "Cancelled"
    if req.drone is not None:
        req.drone.status = "available"

    db.commit()
    db.refresh(req)
    return to_out(req)
