# 10. Testing and Evaluation

## 10.1 Testing Strategy

SafeDrones was evaluated against the ten scenarios defined in Section 13 of the technical plan. Desktop browser functional testing was conducted with Chromium in mock mode after integrating the five Dev 4 components into the supplied SafeDrones-main snapshot. The frontend production build was run with `npm run build`. The mock test used controlled browser geolocation, temporary browser sessions, and simulated requests. A second browser run used the real API through a test-only override of the mock switch; the repository API file was not changed. The actual FastAPI backend was also executed against a newly seeded, disposable SQLite database, using HTTP requests via FastAPI TestClient. Mock results are not evidence that the real backend works. Customer representative acceptance and final team integration remain pending.

## 10.2 Test Scenarios and 10.3 Test Results

| ID | Scenario | Expected | Actual (mock mode) | Actual (real backend) | Evidence |
|---|---|---|---|---|---|
| T1 | Allow geolocation, choose Burns and press SOS | Nearest drone assigned; tracking opens | PASS: SD-01 assigned, Burns selected, tracking opens | FAIL: POST requests returned 501 (expected 201) | 04_KitSelector.png; browser_results.txt; backend_results.txt |
| T2 | Deny geolocation, choose a map point and press SOS | Selected coordinates are saved | PASS: simulated denial, map click and stored coordinates matched | BLOCKED: POST requests not implemented | browser_results.txt |
| T3 | Send six requests before any drone is freed | Sixth returns 409, no available drones | PASS: five Assigned and sixth 409 in mock API | BLOCKED: POST requests not implemented | browser_results.txt |
| T4 | Observe drone movement and ETA | Assigned → En route → Delivered; ETA decreases | PASS: drone position changed, ETA decreased and delivery completed | BLOCKED: request creation and simulation incomplete | T4_Tracking.png; browser_results.txt |
| T5 | Cancel an En route request | Cancelled; drone becomes available | PASS: cancelled request and drone released | BLOCKED: PATCH cancel returned 501; no active real request could be created | 05_Cancellation.png; backend_results.txt |
| T6 | View dashboard while requests are active | Request and busy drone visible; auto-refresh works | PASS: active requests and busy drones shown; new row appeared within a polling interval | PARTIAL: real dashboard displays all five available drones; GET requests 200 with empty list; active delivery not possible | 01_Dashboard.png; 06_Real_Dashboard.png; real_browser_results.txt; backend_results.txt |
| T7 | Submit invalid coordinates using API | HTTP 400 with clear error | NOT RUN: mock does not implement server validation | FAIL: POST requests returned 501 rather than 400 | backend_results.txt |
| T8 | Register, log in and send SOS | Request has user_id | PARTIAL: registration and login navigation work; mock token is stored; mock has no user_id persistence | FAIL: register returned HTTP 500; UI displayed error; cannot verify user association | 02_Login.png; 03_Register.png; browser_results.txt; backend_results.txt |
| T9 | Submit incorrect password | HTTP 401 and visible error | NOT SUPPORTED: mock login accepts any credentials | FAIL: login returned HTTP 500 rather than 401; UI displayed error | backend_results.txt |
| T10 | Open /track/9999 | Not-found message without a crash | PASS: Request not found displayed | FAIL: GET request returned 501 rather than 404 | browser_results.txt; backend_results.txt |

**Evaluation (19 December 2026).** The frontend production build passed. Seven of the ten scenario checks passed in mock mode; one was partially verified, one was not run in mock mode, and one behavior is unsupported by the mock. These results do not imply seven end-to-end integration passes. The actual backend health endpoint and seeded drone listing returned HTTP 200. Request creation, retrieval and cancellation are still unimplemented in the supplied snapshot; authentication endpoints returned HTTP 500. Therefore, final integrated acceptance remains blocked until Dev 2 and Dev 3 complete their implementation. Dev 4 should retest all ten scenarios with the real API after the team merges those changes and record updated evidence.

Map markers were rendered, but the base map tiles did not load in the test environment. The screenshots are real captures of the mock UI; the QA evidence archive contains the images and test logs. No genuine emergency request or physical flight was performed. A Leaflet zoom-transition error (reading _leaflet_pos) occurred during navigation to the dashboard, including after removing the dashboard fit-once animation. Functional checks still passed, but this requires further investigation with Dev 1 in the shared map/route lifecycle; no shared files were changed. The final browser log records the error. The real-API browser run displayed five available drones and correctly surfaced HTTP 500 for login and registration and HTTP 501 for SOS.

## Not tested

- Load or stress testing.
- Real GPS accuracy or physical drone hardware; flight speed of 150 m/s is accelerated for the demo.
- Weather conditions.
- Security or penetration testing.
- Mobile browsers and formal customer acceptance.
