# 5. Requirements Analysis

## 5.1 Stakeholders

*Table 5.1 – SafeDrones stakeholders.*

| Stakeholder | Interest | Impact of SafeDrones |
| :--- | :--- | :--- |
| People in an emergency (end users) | Fast first aid and simple one-button use | Provides quick SOS requests and live drone tracking |
| Operators / dispatchers | Monitor all requests and drone fleet | Centralizes active requests and fleet availability |
| Medical services / hospitals | Faster first response before ambulance arrival | Delivers basic emergency supplies earlier |
| Drone maintenance team | Battery health and drone availability | Tracks battery level and available/busy status |
| Regulator (SHGM) | Safe, legal drone operations | Out of scope for MVP; noted for future compliance |
| Development team & course instructor | Scope completion and grading | Guides deliverables and sprint milestones |

## 5.2 User Requirements

Requirements were gathered through team discussions, where the Product Owner and Customer Representative defined user stories and prioritized them in Jira. Each functional requirement below maps to one user story in the product backlog. Operators only monitor active requests and drones; drone assignment is done automatically by the system.

### 5.2.1 Functional Requirements

*Table 5.2 – Functional requirements and their user stories.*

| ID | Requirement | User Story | Priority |
| :--- | :--- | :--- | :--- |
| FR-1 | The system shall let a user send an emergency request with one button. | US1 | High |
| FR-2 | The system shall detect the user's location automatically, or let them pick it on the map. | US2 | High |
| FR-3 | The system shall assign the nearest available drone. | US3 | High |
| FR-4 | The system shall show the drone's live position and ETA on a map. | US4 | High |
| FR-5 | The system shall show status updates (`Created`, `Assigned`, `En route`, `Delivered`, `Cancelled`, `NoDrone`). | US5 | High |
| FR-6 | The system shall let a user choose a first-aid kit type. | US6 | Medium |
| FR-7 | Operators shall see a dashboard of all requests and drones. | US7 | Medium |
| FR-8 | Users shall be able to register and log in. | US8 | Low |
| FR-9 | Users shall be able to cancel an active request. | US9 | Low |

### 5.2.2 Non-Functional Requirements

*Table 5.3 – Non-functional requirements and how they were verified.*

| ID | Requirement | Verified? |
| :--- | :--- | :--- |
| NFR-1 Usability | An SOS can be sent in ≤ 2 clicks on a desktop browser. | Yes, manual test (mobile not tested, see Chapter 10) |
| NFR-2 Performance | The API responds to a request in < 2 s; the map updates every 2 s. | Yes, observed locally |
| NFR-3 Reliability | The simulation keeps running if one step fails; the UI shows errors instead of crashing. | Partly |
| NFR-4 Security | Passwords are hashed with bcrypt, login uses JWT tokens and inputs are validated. Sending an SOS does not require login, so an emergency request always works. | Yes (code review) |
| NFR-5 Scalability | Supports many simultaneous users. | Not tested (no load test) |
| NFR-6 Portability | Runs in modern desktop browsers. | Chromium-based desktop browsers only; mobile not tested |

## 5.3 System Specifications

- **API endpoints:** `POST /api/requests`, `GET /api/requests/{id}`, `GET /api/requests`, `PATCH /api/requests/{id}/cancel`, `GET /api/drones`, `POST /api/auth/register`, `POST /api/auth/login`.
- **Main entities:** `User`, `Drone`, `EmergencyRequest`.
