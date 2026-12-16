# SafeDrones — Technical Plan (SENG 330 Sprint)

> Read this before you write any code. **Using an AI assistant? Read section 16 first and attach this whole file to your chat.** If something here is wrong or unclear, say so in the group **before** you build around it. Changes to the API contract (section 6) must be announced in the group.

---

## 1. What we are building (MVP scope)

A web app where:
1. A user presses **SOS** and chooses a first-aid kit type.
2. The browser detects the user's location (or the user clicks on the map).
3. The server assigns the **nearest available drone**.
4. A **simulated** drone flies toward the user on a live map, showing status and ETA.
5. An **operator dashboard** shows all requests and all drones.

**In scope:** SOS request, geolocation, nearest-drone assignment, simulated flight, map + ETA, statuses, kit type, operator dashboard, login (if time), cancel (if time).

**Out of scope (goes to "Future Work" in the report):** real drone hardware, native iOS/Android apps, Telegram bot, encrypted "two-phase" signal, weather testing, payments.

---

## 2. Tech stack

| Part | Technology |
|---|---|
| Backend | Python 3.11+, FastAPI, Uvicorn, SQLAlchemy, SQLite |
| Auth (US8) | JWT (python-jose), passlib[bcrypt] |
| Frontend | React 18 + Vite, react-router-dom, axios |
| Map | Leaflet + react-leaflet, OpenStreetMap tiles (free, no API key) |
| Repo | One GitHub repo, linked to Jira |

---

## 3. Repository structure

```
safedrones/
├── README.md              ← how to run (Dev 2)
├── docs/
│   └── TECHNICAL_PLAN.md  ← this file
├── backend/
│   ├── requirements.txt
│   ├── main.py            ← FastAPI app, CORS, startup (Dev 2)
│   ├── database.py        ← engine, session (Dev 3)
│   ├── models.py          ← SQLAlchemy tables: User, Drone, EmergencyRequest (Dev 3)
│   ├── schemas.py         ← Pydantic request/response models (Dev 2)
│   ├── seed.py            ← 5 test drones (Dev 3)
│   ├── geo.py             ← haversine, move_towards (Dev 3)
│   ├── simulation.py      ← background flight loop (Dev 3)
│   ├── auth.py            ← JWT, register/login (Dev 3)
│   └── routers/
│       ├── requests.py    ← /api/requests (Dev 2)
│       └── drones.py      ← /api/drones (Dev 2)
└── frontend/
    ├── package.json
    └── src/
        ├── api.js                 ← axios instance, all API calls (Dev 1)
        ├── mock.js                ← fake data until backend is ready (Dev 1)
        ├── pages/
        │   ├── SosPage.jsx        ← SOS button, kit selector, location (Dev 1 + Dev 4)
        │   ├── TrackingPage.jsx   ← map, ETA, status timeline, cancel (Dev 1 + Dev 4)
        │   ├── DashboardPage.jsx  ← operator dashboard (Dev 4)
        │   ├── LoginPage.jsx      ← (Dev 4)
        │   └── RegisterPage.jsx   ← (Dev 4)
        └── components/
            ├── DroneMap.jsx       ← (Dev 1)
            ├── StatusTimeline.jsx ← (Dev 1)
            └── KitSelector.jsx    ← (Dev 4)
```

One owner per file means fewer merge conflicts. If you need to change someone else's file, tell them first.

---

## 4. How to run (for README)

```bash
# Backend
cd backend
python -m venv venv
venv\Scripts\activate          # Windows   (macOS/Linux: source venv/bin/activate)
pip install -r requirements.txt
python seed.py                 # creates safedrones.db with 5 drones
uvicorn main:app --reload      # http://localhost:8000  (API docs: /docs)

# Frontend
cd frontend
npm install
npm run dev                    # http://localhost:5173
```

The backend must allow CORS from `http://localhost:5173`.

---

## 5. Database (SQLite, SQLAlchemy)

### users (US8)
| column | type | notes |
|---|---|---|
| id | int PK | |
| email | str, unique | |
| password_hash | str | bcrypt |
| role | str | `"user"` or `"operator"` |
| created_at | datetime | |

### drones
| column | type | notes |
|---|---|---|
| id | int PK | |
| name | str | e.g. `"SD-01"` |
| lat | float | current position |
| lng | float | current position |
| status | str | `"available"`, `"busy"` |
| battery | int | 0–100 |

### requests
| column | type | notes |
|---|---|---|
| id | int PK | |
| user_id | int FK, **nullable** | stays null until login (US8) is done |
| lat, lng | float | where the user is |
| kit_type | str | `General`, `Burns`, `Allergy`, `Bleeding` |
| status | str | see section 7 |
| drone_id | int FK, nullable | |
| created_at | datetime | |
| delivered_at | datetime, nullable | |

### Seed drones (seed.py), Ankara
| name | lat | lng | area |
|---|---|---|---|
| SD-01 | 39.9760 | 32.7450 | OSTİM |
| SD-02 | 39.9334 | 32.8597 | Kızılay |
| SD-03 | 39.8900 | 32.7000 | Ümitköy |
| SD-04 | 39.9800 | 32.8600 | Keçiören |
| SD-05 | 39.9200 | 32.8000 | Balgat |

All drones start with status `available` and battery 100.

---

## 6. API contract

Base URL: `http://localhost:8000/api`. All bodies are JSON.
Errors use FastAPI's default format: `{ "detail": "message" }`.

### POST /api/requests  (US1, US2, US3, US6)
Creates a request and assigns the nearest available drone immediately.

Request:
```json
{ "lat": 39.9700, "lng": 32.7600, "kit_type": "General" }
```
Response `201`:
```json
{
  "id": 7,
  "status": "Assigned",
  "kit_type": "General",
  "lat": 39.97, "lng": 32.76,
  "drone": { "id": 1, "name": "SD-01", "lat": 39.976, "lng": 32.745 },
  "eta_seconds": 14,
  "created_at": "2026-12-18T19:02:11"
}
```
Errors:
- `400` – `lat` is not in −90..90, `lng` is not in −180..180, or `kit_type` is not one of the allowed values
- `409` – `"No available drones. Please try again shortly."` (request is saved with status `NoDrone`)

### GET /api/requests/{id}  (US4, US5), polled by the tracking page every 2 s
Response `200`: same shape as above, with current drone position, `status` and `eta_seconds`.
Error: `404` – request not found.

### GET /api/requests  (US7)
Response `200`: list of requests, newest first, same shape as above (`drone` can be `null`).

### PATCH /api/requests/{id}/cancel  (US9)
Response `200`: request with `"status": "Cancelled"`; the drone becomes `available`.
Error: `409` – `"Only Assigned or En route requests can be cancelled."`

### GET /api/drones  (US7)
Response `200`:
```json
[ { "id": 1, "name": "SD-01", "lat": 39.976, "lng": 32.745, "status": "busy", "battery": 93 } ]
```

### POST /api/auth/register  (US8)
Request: `{ "email": "a@b.com", "password": "secret123" }`. Response `201`: `{ "id": 3, "email": "a@b.com" }`.
Error: `409` – email already registered.

### POST /api/auth/login  (US8)
Request: `{ "email": "a@b.com", "password": "secret123" }`. Response `200`: `{ "access_token": "...", "token_type": "bearer" }`.
Error: `401` – wrong email or password.
After login, the frontend sends `Authorization: Bearer <token>` and the backend fills `user_id`. Requests without a token still work, so the demo never breaks.

---

## 7. Request status flow

```
Created ──► Assigned ──► En route ──► Delivered
               │             │
               └──► Cancelled ◄┘
Created ──► NoDrone   (no available drone at that moment)
```

| Status | Set by | When |
|---|---|---|
| Created | POST /requests | request saved |
| Assigned | POST /requests | nearest drone found, drone → `busy` |
| En route | simulation | first simulation tick after assignment |
| Delivered | simulation | drone reaches user; drone → `available` at the user's location |
| Cancelled | PATCH cancel | drone → `available` where it is |
| NoDrone | POST /requests | no available drone |

---

## 8. Drone logic (Dev 3)

**Nearest drone:** use the haversine distance between the user and every `available` drone and pick the smallest. If there is none, return `NoDrone`.

```python
def haversine_m(lat1, lng1, lat2, lng2) -> float:
    R = 6_371_000
    p1, p2 = radians(lat1), radians(lat2)
    dp, dl = radians(lat2 - lat1), radians(lng2 - lng1)
    a = sin(dp/2)**2 + cos(p1)*cos(p2)*sin(dl/2)**2
    return 2 * R * asin(sqrt(a))
```

**Simulation loop** (`simulation.py`, started on FastAPI startup as an asyncio background task):
- Every **1 second**, for each request in `Assigned` or `En route`:
  - If `Assigned`, change it to `En route`.
  - Move the drone toward the user by `SPEED_MPS` metres (interpolate lat/lng by the fraction `step / remaining_distance`).
  - If `remaining_distance <= SPEED_MPS`: put the drone exactly on the user, set request `Delivered` and `delivered_at`, set drone `available`.
  - Reduce battery by 1 for every km flown (do not go below 0).
- `SPEED_MPS = 150`. This is **accelerated for the demo**, so a delivery takes 10–60 s instead of minutes. Say so in the report.
- `eta_seconds = round(remaining_distance / SPEED_MPS)`.

---

## 9. Frontend behaviour

| Page | Route | What it does |
|---|---|---|
| SosPage | `/` | Asks for geolocation on load. Shows a small map with the user's position; if permission is denied, the user clicks on the map. Kit selector. Big red **SOS** button → POST → navigate to `/track/:id`. |
| TrackingPage | `/track/:id` | Polls GET every 2 s. Map with a user marker and a drone marker, ETA ("Arriving in 23 s"), status timeline, **Cancel** button while Assigned/En route. Stops polling and shows "Delivered ✅" when done. |
| DashboardPage | `/dashboard` | Polls every 3 s. Table of requests (id, kit, status, drone, time), table of drones (name, status, battery), map with all drones. |
| Login / Register | `/login`, `/register` | Forms; the token is saved in localStorage. |

**Until the backend is ready, use `mock.js`.** It returns data in exactly the shapes from section 6. Put a single switch in `api.js` (`const USE_MOCK = true`) so moving to the real API is a one-line change.

Map tiles:
```
https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
attribution: © OpenStreetMap contributors
```
Map centre: `[39.94, 32.78]`, zoom `12`.

---

## 10. Git workflow

- `main` is protected: no direct pushes.
- One branch per Jira sub-task: `SD-<number>-short-name`, e.g. `SD-12-sos-endpoint`.
- Commit messages start with the Jira key: `SD-12 add POST /api/requests`. Jira then shows the commits inside the task, which is extra evidence for the report.
- Finished work goes into a **Pull Request**. One other person reviews it (5 minutes is enough), then it is merged.
- Run `git pull origin main` before you start working each day.
- Never commit `venv/`, `node_modules/`, `safedrones.db`, or `.env`. Add them to `.gitignore`.

---

## 11. Definition of Done

A task can move to **Done** only when:
1. The code is merged into `main`.
2. It runs on **another team member's** machine, not only on yours.
3. The Jira task has a short comment saying what was done (and a screenshot if it's UI).

---

## 12. Integration milestones

| Date | Must work end-to-end |
|---|---|
| **Thu 17.12** | Repo + skeleton + README; both apps start; `/docs` opens; API contract agreed |
| **Fri 18.12** | SOS button → POST → drone assigned → response shown on screen (no map yet is fine) |
| **Sun 20.12** | Full flow: SOS → map → drone moves → ETA → Delivered; dashboard shows data |
| **Mon 21.12** | Tested, bugs fixed, Sprint Review demo, Retrospective, sprint closed |
| **Tue 22.12** | Report PDF + slides submitted |

If the Fri or Sun milestone is missed, the PO and Scrum Master cut scope: drop US9 first, then US8.

---

## 13. Test scenarios (Dev 4 runs these; results go in report section 10)

| ID | Scenario | Expected result |
|---|---|---|
| T1 | Allow location, choose "Burns", press SOS | Request created, nearest drone assigned, tracking page opens |
| T2 | Deny location, click on map, press SOS | Request created with the clicked coordinates |
| T3 | Send 6 requests quickly (only 5 drones) | 6th gets "No available drones" (409) |
| T4 | Watch tracking page | Drone moves, ETA decreases, status Assigned → En route → Delivered |
| T5 | Cancel while En route | Status Cancelled, drone becomes available on dashboard |
| T6 | Open dashboard during a delivery | Request and busy drone visible, auto-refresh works |
| T7 | Send invalid coordinates via /docs | 400 with a clear message |
| T8 | Register, log in, send SOS | Request has user_id set |
| T9 | Wrong password | 401, error shown in UI |
| T10 | Open /track/9999 | "Request not found" message, no crash |

**Not tested (state this honestly in the report):** load/stress testing, real GPS accuracy, real drone hardware, weather conditions, security/penetration testing, mobile browsers (unless someone checks).

---

## 14. Exact versions

`backend/requirements.txt`:
```
fastapi==0.115.*
uvicorn[standard]==0.32.*
sqlalchemy==2.0.*
pydantic==2.*
python-jose[cryptography]==3.3.*
passlib[bcrypt]==1.7.*
bcrypt==4.0.1
```
Use **SQLAlchemy 2.0 style** (`DeclarativeBase`, `Mapped`, `mapped_column`) and **Pydantic v2** (`model_config = ConfigDict(from_attributes=True)`).

`frontend/package.json` dependencies:
```
react ^18.3, react-dom ^18.3, react-router-dom ^6, axios ^1,
leaflet ^1.9, react-leaflet ^4.2      ← v4, NOT v5 (v5 needs React 19)
```
Leaflet + Vite fix: import `leaflet/dist/leaflet.css` once in `main.jsx`, and set the default marker icon URLs manually (the markers are invisible otherwise).

---

## 15. Internal interfaces (exact names — do not rename)

### Backend
```python
# database.py  (Dev 3)
engine; SessionLocal; class Base(DeclarativeBase)
def get_db() -> Iterator[Session]          # FastAPI dependency, yields a session

# models.py  (Dev 3)   table names: users, drones, requests
class User(Base)
class Drone(Base)
class EmergencyRequest(Base)   # NOT "Request": that name clashes with fastapi.Request
# constants
KIT_TYPES = ["General", "Burns", "Allergy", "Bleeding"]
STATUSES  = ["Created", "Assigned", "En route", "Delivered", "Cancelled", "NoDrone"]

# geo.py  (Dev 3) — pure functions except the last one
def haversine_m(lat1: float, lng1: float, lat2: float, lng2: float) -> float
def move_towards(lat: float, lng: float, target_lat: float, target_lng: float,
                 step_m: float) -> tuple[float, float]
def find_nearest_available_drone(db: Session, lat: float, lng: float) -> Drone | None

# simulation.py  (Dev 3)
SPEED_MPS = 150
def eta_seconds(req: EmergencyRequest, drone: Drone | None) -> int | None
async def simulation_loop() -> None        # infinite loop, 1 tick per second, own session per tick

# auth.py  (Dev 3)
router = APIRouter(prefix="/api/auth")     # /register, /login
def get_current_user_optional(...) -> User | None   # dependency; None if no/invalid token

# schemas.py  (Dev 2)
class RequestCreate(BaseModel):  lat: float; lng: float; kit_type: str
class DroneOut(BaseModel):       id, name, lat, lng, status, battery
class DroneShort(BaseModel):     id, name, lat, lng
class RequestOut(BaseModel):     id, status, kit_type, lat, lng,
                                 drone: DroneShort | None, eta_seconds: int | None,
                                 created_at: datetime, delivered_at: datetime | None
class UserCreate(BaseModel):     email: str; password: str
class TokenOut(BaseModel):       access_token: str; token_type: str = "bearer"

# routers/requests.py → router = APIRouter(prefix="/api/requests")   (Dev 2)
# routers/drones.py   → router = APIRouter(prefix="/api/drones")     (Dev 2)

# main.py  (Dev 2)
# - CORS for http://localhost:5173
# - on startup: Base.metadata.create_all(engine); asyncio.create_task(simulation_loop())
# - include routers: requests, drones, auth
```
Datetimes are returned as ISO strings without timezone (`2026-12-18T19:02:11`).
Status and kit strings must match **exactly**, including the space in `"En route"`.

### Frontend (`src/api.js`, Dev 1). All components use only these functions
```js
export const USE_MOCK = true;   // switch to false when the backend is ready
createRequest({ lat, lng, kit_type })  // → RequestOut
getRequest(id)                         // → RequestOut
listRequests()                         // → RequestOut[]
cancelRequest(id)                      // → RequestOut
listDrones()                           // → DroneOut[]
register(email, password)              // → { id, email }
login(email, password)                 // → saves token to localStorage, returns TokenOut
```
Components never call axios directly.

---

## 16. Rules for using AI assistants

Everyone may use AI. To keep 7 people's AI-generated code compatible:

1. **Always give your AI this whole file** at the start of the chat.
2. Tell it your role and **the exact files you own** (section 17). It must not create or edit other files.
3. The API contract (section 6), statuses (section 7) and interfaces (section 15) are **fixed**. The AI must not rename fields, add endpoints or "improve" the structure.
4. If the AI says something is missing or wants to change the contract: **stop and ask in the group**. Don't let it invent.
5. Don't add libraries that aren't in section 14 without asking the group.
6. Run and test the code yourself before the PR. "The AI said it works" is not Done.
7. Small commits, one Jira sub-task per branch (section 10).

### Prompt template (copy, fill in, paste with this file attached)

```
I'm working on a team project. The attached TECHNICAL_PLAN.md is our agreed
specification — follow it exactly.

My role: <ROLE>.
Files I own (only create/edit these): <FILES>.
My current Jira task: <SD-XX: task name>.

Rules:
- Follow the API contract (sec. 6), statuses (sec. 7), versions (sec. 14) and
  internal interfaces (sec. 15) exactly. Do not rename anything.
- Do not modify files owned by other people. If my code needs something from
  their files, import it using the names in section 15 and assume it exists.
- Do not add new libraries, endpoints or fields.
- If something in the spec is ambiguous or missing, ask me instead of guessing.
- Give me complete files, and tell me how to test this task locally.
```

---

## 17. Who owns what (use this in the AI prompt)

| Role | Files owned | Jira tasks / stories |
|---|---|---|
| **Dev 1 — Frontend** | `src/api.js`, `src/mock.js`, `src/main.jsx`, `src/App.jsx` (routes), `pages/SosPage.jsx`, `pages/TrackingPage.jsx`, `components/DroneMap.jsx`, `components/StatusTimeline.jsx` | US1 FE, US2 FE, US4 FE (map, polling, ETA), US5 FE |
| **Dev 2 — Backend** | `README.md`, `.gitignore`, `backend/requirements.txt`, `main.py`, `schemas.py`, `routers/requests.py`, `routers/drones.py`; frontend scaffold (`npm create vite`), then handed to Dev 1 | Repo setup, US1 BE, US2 validation, US3 lock/release, US4 GET endpoint, US5 status transitions, US6 BE, US7 BE, US9 BE |
| **Dev 3 — DB + Logic** | `database.py`, `models.py`, `seed.py`, `geo.py`, `simulation.py`, `auth.py` | US1 DB, US3 (drones table, seed, nearest drone), US4 simulation, US8 BE |
| **Dev 4 — Dashboard + QA** | `pages/DashboardPage.jsx`, `pages/LoginPage.jsx`, `pages/RegisterPage.jsx`, `components/KitSelector.jsx`, `components/CancelButton.jsx`, `docs/report/10_testing.md` | US6 FE, US7 FE, US8 FE, US9 FE, test scenarios (sec. 13) |
| **Customer Rep** | `docs/diagrams/*` (use case, sequence, class, state) | UML diagrams, acceptance testing as a user |
| **Scrum Master** | Jira board, `docs/sprint/*`, `docs/presentation/outline.md` | Daily stand-ups 21:00, screenshots, Retro, slides |
| **Product Owner** | final report | Backlog priority, scope cuts, Sprint Review, report assembly |

Dev 1 and Dev 4 both use `SosPage` / `TrackingPage`: Dev 4 builds `KitSelector` and `CancelButton` as separate components, and Dev 1 places them on the page.
