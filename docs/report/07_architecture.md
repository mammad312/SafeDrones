# 7. System Architecture and Design

> **Owner:** Dev 2 (+ Dev 3 for models)  
> **Template section:** 7. System Architecture and Design

## 7.1 System Architecture

SafeDrones follows a three-layer client–server web architecture separating presentation, RESTful application logic, and persistent storage, complemented by an asynchronous background simulation loop inside the backend process:

1. **Presentation Layer (React 18 + Vite SPA):** Runs in the user's browser on `http://localhost:5173`. It uses `react-router-dom` for page navigation (`/`, `/track/:id`, `/dashboard`, `/login`, `/register`), `leaflet` / `react-leaflet` with OpenStreetMap tiles for interactive maps, and a centralized `axios` API client (`frontend/src/api.js`) that communicates exclusively over HTTP/JSON with the backend (or a local mock module when `USE_MOCK` is enabled).
2. **Application Layer (FastAPI + Uvicorn):** Runs on `http://localhost:8000` with CORS enabled for the frontend origin. FastAPI routers handle emergency request lifecycle (`backend/routers/requests.py`), fleet listing (`backend/routers/drones.py`), and optional JWT authentication (`backend/auth.py`), enforcing the Pydantic v2 API contract defined in `backend/schemas.py`. On startup, the FastAPI lifespan handler initializes the database schema and launches `simulation_loop()` (`backend/simulation.py`) as a non-blocking `asyncio` background task.
3. **Data Layer (SQLAlchemy 2.0 + SQLite):** Stores users, drones, and emergency requests in a relational SQLite database (`safedrones.db`). Each HTTP request and each 1-second simulation tick opens and commits its own SQLAlchemy session via `SessionLocal` (`backend/database.py`).

```mermaid
flowchart LR
    Browser["React 18 SPA (Vite + Leaflet)\nhttp://localhost:5173"]
    API["FastAPI REST API (Uvicorn)\n/api/requests, /api/drones, /api/auth"]
    Sim["Background Simulation Task\nsimulation_loop() every 1 s"]
    DB[("SQLite Database\nsafedrones.db")]
    OSM["OpenStreetMap Tile Server\ntile.openstreetmap.org"]

    Browser -- "HTTP / JSON (axios, polling)" --> API
    Browser -- "Map tiles" --> OSM
    API -- "SQLAlchemy ORM" --> DB
    Sim -- "SQLAlchemy ORM (1 s tick)" --> DB
```
*Figure 7.1 – SafeDrones three-layer client–server architecture and background simulation loop.*

## 7.2 Structural Models

### 7.2.1 Class Diagram

The backend domain is represented by three SQLAlchemy ORM entity classes mapped to SQLite tables in `backend/models.py`:

| Class | Table | Key Attributes | Responsibilities |
|---|---|---|---|
| `User` | `users` | `id`, `email`, `password_hash`, `role`, `created_at` | Represents registered users and operators (`"user"` or `"operator"`). |
| `Drone` | `drones` | `id`, `name`, `lat`, `lng`, `status`, `battery` | Represents a simulated delivery drone, its live coordinates, availability (`"available"` / `"busy"`), and battery percentage (`0–100`). |
| `EmergencyRequest` | `requests` | `id`, `user_id`, `lat`, `lng`, `kit_type`, `status`, `drone_id`, `created_at`, `delivered_at` | Represents an SOS request, selected first-aid kit, lifecycle status, and optional links to `User` and `Drone`. |

*Table 7.1 – Core domain classes and persistent attributes in `backend/models.py`.*

```mermaid
classDiagram
    class User {
        +int id
        +str email
        +str password_hash
        +str role
        +datetime created_at
    }
    class Drone {
        +int id
        +str name
        +float lat
        +float lng
        +str status
        +int battery
    }
    class EmergencyRequest {
        +int id
        +int? user_id
        +float lat
        +float lng
        +str kit_type
        +str status
        +int? drone_id
        +datetime created_at
        +datetime? delivered_at
    }

    User "0..1" --> "0..*" EmergencyRequest : submits
    Drone "0..1" <-- "0..*" EmergencyRequest : assigned_to
```
*Figure 7.2 – Structural class diagram of SafeDrones domain entities.*

### 7.2.2 Inheritance (Generalization)

Domain entities in SafeDrones intentionally favor flat relational modeling over deep domain inheritance hierarchies. Instead of subclassing `User` into separate `Citizen` and `Operator` classes, role differentiation is stored in the `User.role` attribute (`"user"` or `"operator"`). At the framework level, technical inheritance is used in two places:

- **ORM persistence:** `User`, `Drone`, and `EmergencyRequest` inherit from SQLAlchemy's `Base` (`DeclarativeBase`) in `backend/database.py`.
- **API serialization:** In `backend/schemas.py`, `DroneOut` inherits from `DroneShort` (`id`, `name`, `lat`, `lng`) to add fleet-level fields (`status`, `battery`), and all request/response schemas inherit from Pydantic's `BaseModel`.

### 7.2.3 Aggregation / Composition

The system models loose associations rather than strict ownership composition so that historical records remain intact independently:

- **`EmergencyRequest` — `Drone` (nullable association, `0..*` to `0..1`):** A request references an assigned drone via `drone_id` (and SQLAlchemy `relationship()`), which remains `None` when no drone is available (`NoDrone`). Cancelling or completing a request does not delete the `Drone` record; it returns the drone's `status` to `"available"`.
- **`User` — `EmergencyRequest` (nullable association, `0..*` to `0..1`):** Requests optionally reference `user_id` when an authenticated JWT bearer token is supplied, allowing anonymous SOS requests to continue working if login is skipped.

## 7.3 Behavioral Models

### 7.3.1 Event-Driven Model

Runtime behavior is driven by two periodic loops interacting through the shared database state:

1. **Backend Simulation Tick (1-second interval):** `simulation_loop()` runs continuously in the FastAPI event loop. Every second, `tick()` queries all requests in `Assigned` or `En route`, transitions `Assigned` requests to `En route`, advances each assigned drone toward the target coordinates by `SPEED_MPS = 150` meters using linear interpolation, decrements battery by 1% per kilometer flown, and marks the request `Delivered` (releasing the drone as `available` at the user's coordinates) once the remaining distance is within one step.
2. **Frontend Polling (2-second / 3-second intervals):** `TrackingPage` polls `GET /api/requests/{id}` every 2 seconds to refresh the drone marker, status timeline, and `eta_seconds`, stopping automatically when a terminal state (`Delivered`, `Cancelled`, `NoDrone`) is reached. `DashboardPage` polls `GET /api/requests` and `GET /api/drones` every 3 seconds to keep the operator view synchronized.

### 7.3.2 State Diagram

An `EmergencyRequest` progresses through a deterministic state machine enforced by `POST /api/requests`, `PATCH /api/requests/{id}/cancel`, and `simulation.tick()`, while each `Drone` toggles between `"available"` and `"busy"`.

```mermaid
stateDiagram-v2
    [*] --> Created : POST /api/requests
    Created --> Assigned : Nearest available drone locked (drone = busy)
    Created --> NoDrone : All drones busy (HTTP 409)
    Assigned --> En_route : First simulation tick
    En_route --> Delivered : Drone arrives (drone = available)
    Assigned --> Cancelled : PATCH /cancel (drone = available)
    En_route --> Cancelled : PATCH /cancel (drone = available)
    Delivered --> [*]
    Cancelled --> [*]
    NoDrone --> [*]
```
*Figure 7.3 – `EmergencyRequest` lifecycle state diagram (`En_route` represents the `"En route"` status string).*
