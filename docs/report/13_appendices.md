# 13. Appendices

> **Owner:** Scrum Master (+ Dev 2)  
> **Template section:** 13. Appendices  
> Write in English, full sentences, no sample text from the template. Delete the hints (lines starting with 💡) when done.


## Appendix A: Source Code

The complete project source code, technical specification, and sprint documentation are hosted in the team's GitHub repository:

- **Repository URL:** `https://github.com/mammad312/SafeDrones`

Key backend excerpts demonstrating the API contract and request dispatch flow:

1. **API Contract Schemas (`backend/schemas.py`):**

```python
class RequestCreate(BaseModel):
    lat: float
    lng: float
    kit_type: str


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
```

2. **Request Cancellation & Drone Release (`backend/routers/requests.py`):**

```python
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
```

## Appendix B: Sprint Backlog
💡 Jira screenshots with one sentence each: backlog, board at start / mid / end, burndown chart, sprint report, one story with sub-tasks. Files in ../screenshots/.

## Appendix C: User Guide
💡 How to run (from README) + how to use: send SOS, track, cancel, dashboard.

## Appendix D: Daily Stand-up Evidence
💡 Stand-up screenshots per day.
