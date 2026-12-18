# 8. System Implementation

> **Owner:** Dev 3 + Dev 2  
> **Template section:** 8. System Implementation

## 8.1 Development Environment

SafeDrones was developed collaboratively across Windows and macOS workstations using Visual Studio Code as the primary IDE. The backend targets **Python 3.11+** with FastAPI (`0.115.*`), Uvicorn (`0.32.*`), SQLAlchemy (`2.0.*`), Pydantic (`2.*`), `python-jose[cryptography]` (`3.3.*`), and `passlib[bcrypt]` (`1.7.*`). The frontend targets **Node.js 18+** with React (`^18.3`), Vite, `react-router-dom` (`^6`), `axios` (`^1`), and Leaflet (`^1.9`) / `react-leaflet` (`^4.2`).

Version control and task tracking were managed through GitHub and Jira (project key `SD`). To prevent merge conflicts across the seven-person team, `main` was protected against direct pushes, each file was assigned a single owner in `docs/TECHNICAL_PLAN.md`, and every Jira sub-task was implemented on a dedicated branch (`SD-<number>-short-name`) and merged via peer-reviewed Pull Requests.

## 8.2 System Components

**Frontend (`frontend/`):** Built as a single-page application in React and Vite, the frontend separates API transport from UI components via `src/api.js`, which exposes uniform async functions (`createRequest`, `getRequest`, `listRequests`, `cancelRequest`, `listDrones`, `register`, `login`) and a `USE_MOCK` flag backed by `src/mock.js` for parallel frontend development. Pages cover emergency dispatch (`SosPage.jsx`), live tracking (`TrackingPage.jsx`), fleet monitoring (`DashboardPage.jsx`), and authentication (`LoginPage.jsx`, `RegisterPage.jsx`), supported by reusable map (`DroneMap.jsx`), timeline (`StatusTimeline.jsx`), kit selection (`KitSelector.jsx`), and cancellation (`CancelButton.jsx`) components.

**Backend REST API (`backend/main.py`, `backend/schemas.py`, `backend/routers/`):** Implemented with FastAPI and Pydantic v2, the API layer exposes JSON endpoints under `/api` with CORS configured for `http://localhost:5173`. `schemas.py` enforces strict request and response shapes (`RequestCreate`, `RequestOut`, `DroneOut`, `DroneShort`, `UserCreate`, `UserOut`, `TokenOut`). `routers/requests.py` handles coordinate and kit validation, atomic drone assignment/locking, request retrieval (newest first), and cancellation/drone release, while `routers/drones.py` serves fleet state and `auth.py` handles optional JWT-based registration and login.

**Flight Simulation & Geolocation (`backend/geo.py`, `backend/simulation.py`):** Geographic calculations use the spherical Haversine formula (`haversine_m`) to compute surface distance in meters and select the nearest `"available"` drone (`find_nearest_available_drone`). During flight, `simulation_loop()` runs inside FastAPI's async lifespan, invoking `tick()` every 1 second to transition `Assigned` requests to `En route`, interpolate drone coordinates toward the destination at an accelerated demo speed of `SPEED_MPS = 150` m/s (`move_towards`), update battery consumption, and compute `eta_seconds` until arrival.

**Database (`backend/database.py`, `backend/models.py`, `backend/seed.py`):** Persistence uses SQLite (`safedrones.db`) accessed through SQLAlchemy 2.0 `DeclarativeBase` models (`User`, `Drone`, `EmergencyRequest`) and a per-request `get_db()` session dependency (`check_same_thread=False` to allow concurrent access from API handlers and the simulation task). Running `python seed.py` initializes a clean schema populated with 5 drones (`SD-01` through `SD-05`) stationed across Ankara districts at 100% battery.

## 8.3 Code Structure

The repository is organized into isolated `backend/`, `frontend/`, and `docs/` directories:

```text
SafeDrones/
├── README.md                        # Local setup instructions and role task index
├── CONTRIBUTING.md                  # Branch, PR, and documentation workflow rules
├── docs/
│   ├── TECHNICAL_PLAN.md            # Fixed API contract, schemas, and file ownership
│   ├── report/                      # Capstone report chapter drafts
│   └── sprint/                      # Backlog, sprint plan, daily logs, review, retro
├── backend/
│   ├── requirements.txt             # Pinned Python dependencies
│   ├── main.py                      # FastAPI app, CORS, lifespan startup, /api/health
│   ├── database.py                  # SQLAlchemy engine, SessionLocal, Base, get_db()
│   ├── models.py                    # User, Drone, EmergencyRequest ORM tables & constants
│   ├── schemas.py                   # Pydantic v2 API contract models
│   ├── seed.py                      # Seeds 5 Ankara test drones into safedrones.db
│   ├── geo.py                       # Haversine distance, movement interpolation, nearest drone
│   ├── simulation.py                # 1-second background flight loop and ETA calculation
│   ├── auth.py                      # JWT register/login and optional bearer dependency
│   └── routers/
│       ├── requests.py              # POST/GET/PATCH endpoints for /api/requests
│       └── drones.py                # GET endpoint for /api/drones
└── frontend/
    └── src/
        ├── api.js                   # Centralized axios client + USE_MOCK switch
        ├── mock.js                  # In-browser mock responses matching the API contract
        ├── pages/                   # SosPage, TrackingPage, DashboardPage, Login, Register
        └── components/              # DroneMap, StatusTimeline, KitSelector, CancelButton
```

In `backend/routers/requests.py`, incoming SOS requests are validated against geographic bounds and `KIT_TYPES`, then matched atomically to the closest available drone (or persisted as `NoDrone` with HTTP `409` if the fleet is fully occupied):

```python
if not (-90 <= data.lat <= 90) or not (-180 <= data.lng <= 180):
    raise HTTPException(status_code=400, detail="Invalid coordinates...")
if data.kit_type not in KIT_TYPES:
    raise HTTPException(status_code=400, detail=f"Invalid kit_type...")

drone = find_nearest_available_drone(db, data.lat, data.lng)
if drone is None:
    req.status = "NoDrone"
    db.commit()
    raise HTTPException(status_code=409, detail="No available drones. Please try again shortly.")

drone.status = "busy"
req.drone_id = drone.id
req.status = "Assigned"
db.commit()
```

Complete backend and frontend source listings are linked and excerpted in **Appendix A**.
