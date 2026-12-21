# 10. Testing and Evaluation

## 10.1 Testing Strategy

SafeDrones was evaluated against the ten functional scenarios in Section 13 of the technical plan. The initial mock-mode checks on 19 December 2026 identified unavailable backend functions in the earlier snapshot; those results are historical, not evidence of successful integration.

On 21 December 2026, QA retested the supplied main snapshot (commit `1d0cbfcc75b4f820807665a12af93dffbf9dc0a4`) with the actual FastAPI application, React frontend, and a separate SQLite database seeded with five simulated drones. The frontend production build (`npm run build`) passed. Chromium browser automation exercised the interfaces, while direct HTTP requests checked server response codes and the database was queried to confirm user association. The browser geolocation was controlled for repeatability, and permission denial was simulated using a browser test override. No real emergency was submitted.

The source snapshot contains `USE_MOCK = true` in `frontend/src/api.js`. QA set it to false in the isolated test copy only to exercise the real backend. This configuration change was not included in the Dev 4 deliverables. A subsequent screenshot retake also used this isolated real-API setup, with working OpenStreetMap access. The team-approved main branch must still be retested once its real-API setting and Leaflet fix are merged.

## 10.2 Test Scenarios

**Table 10.1 – Functional test scenarios from the technical plan.**

| ID | Scenario | Expected result |
|---|---|---|
| T1 | Allow location, select Burns and press SOS | Request created, nearest drone assigned and tracking opened. |
| T2 | Deny location, pick a map point and submit | Request saved with picked coordinates. |
| T3 | Send six requests before any drone is freed | Five drones assigned; sixth request returns 409. |
| T4 | Observe the tracking page | Drone moves, ETA decreases and timeline reaches Delivered. |
| T5 | Cancel an En route request | Cancelled status and available drone. |
| T6 | Monitor the dashboard during delivery | Active request and busy drone visible; automatic refresh. |
| T7 | Submit invalid coordinates | HTTP 400 with a clear error. |
| T8 | Register, log in and submit SOS | Request linked to the registered user. |
| T9 | Enter an incorrect password | HTTP 401 and visible login error. |
| T10 | Open a nonexistent tracking request | Not-found message without a page crash. |

## 10.3 Test Results

**Table 10.2 – Real-backend functional test results, 21 December 2026.**

| ID | Actual result | Result | Evidence |
|---|---|---|---|
| T1 | Browser POST returned 201, Burns was saved, SD-01 was assigned and tracking opened. | PASS | Figure 9.1; [QA log](../qa/qa_results_2026-12-21.txt) |
| T2 | Simulated browser denial, clicked map and submitted; HTTP 201 and persisted coordinates matched the selection. | PASS | [QA log](../qa/qa_results_2026-12-21.txt) |
| T3 | Five HTTP 201 responses with different drones followed by HTTP 409 and No available drones. | PASS | [QA log](../qa/qa_results_2026-12-21.txt) |
| T4 | Assigned → En route → Delivered; drone position changed, ETA decreased from 9 to 8 seconds and drone was released at delivery. | PASS | Figures 9.2–9.3; [QA log](../qa/qa_results_2026-12-21.txt) |
| T5 | Browser confirmation during En route; PATCH returned 200, status became Cancelled and the drone was available in the API. | PASS | Figure 9.7; [QA log](../qa/qa_results_2026-12-21.txt) |
| T6 | Open dashboard automatically displayed a new real request and a busy drone, then refreshed to Cancelled. | PASS | Figure 9.4; [QA log](../qa/qa_results_2026-12-21.txt) |
| T7 | Direct HTTP POST with latitude 99 returned 400 and Invalid coordinates. | PASS | [QA log](../qa/qa_results_2026-12-21.txt) (direct API equivalent of the Swagger request) |
| T8 | Register 201; login 200; authenticated SOS 201; saved request user_id matched the registered user. | PASS | Figures 9.5–9.6; [QA log](../qa/qa_results_2026-12-21.txt) and database assertion |
| T9 | Wrong password returned HTTP 401 and visible Wrong email or password message. | PASS | Figure 10.1; [QA log](../qa/qa_results_2026-12-21.txt) |
| T10 | GET /requests/9999 returned HTTP 404 and the tracking page displayed Request not found. | PASS | Figure 10.2; [QA log](../qa/qa_results_2026-12-21.txt) |

![Figure 10.1 – Login error displayed after an incorrect password.](../screenshots/qa_wrong_password.png)

![Figure 10.2 – Tracking interface for a nonexistent request.](../screenshots/qa_not_found.png)

All ten listed functional scenarios passed (10/10) in the local real-API run. The original scenario output, recorded browser errors and subsequent screenshot-retake output are available in the repository [QA log](../qa/qa_results_2026-12-21.txt). The updated map screenshots are linked in Chapter 9. These functional passes do not imply flawless rendering or production readiness.

**Observed limitations and follow-up.** OpenStreetMap base tiles failed to load in the original restricted test environment, although the map markers and location selection worked. A browser error reading `_leaflet_pos` was recorded during that run; functional checks still passed. The subsequent screenshot retake loaded real map tiles on the SOS, tracking, delivery, dashboard and cancellation screens. No page errors were captured in those limited retake sessions, but this is not verification of the planned Leaflet fix. A quick regression test of the updated main branch is pending the team’s merge of the real-API configuration and Leaflet fix. The test result and limitations will be updated after that retest.

Load, stress, mobile-browser compatibility, security/penetration, weather, actual GPS accuracy, physical drone operation, and formal customer acceptance were outside this test run.
