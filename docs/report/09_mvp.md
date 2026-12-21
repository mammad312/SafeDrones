# 9. MVP Development

## 9.1 MVP Definition

The SafeDrones minimum viable product demonstrates an emergency first-aid delivery workflow using a browser application and simulated drones. A person requests a first-aid kit at a detected or manually selected location. The server assigns the nearest available simulated drone, and the tracking interface shows the progress until delivery. Operators can monitor requests and drone availability. Optional registration and login, kit selection, and cancellation extend the core workflow.

The implementation uses React and Leaflet on the frontend, FastAPI and SQLite on the backend, and a background flight simulation. Five drones are seeded at predefined positions in Ankara. The simulation uses an accelerated speed of 150 m/s for demonstration purposes; no physical aircraft is controlled and no real emergency service is provided.

## 9.2 Implemented Features

**Table 9.1 – MVP user story implementation and verification (21 December 2026).**

| User story | Implemented? | Evidence and scope |
|---|---|---|
| US1 – Emergency SOS request | Yes | A browser SOS submission returned HTTP 201 (T1). |
| US2 – Geolocation and manual location | Yes | Browser-controlled geolocation and simulated denial with map click both produced requests (T1–T2). |
| US3 – Nearest available drone assignment | Yes | SD-01 was assigned for a nearby location; five distinct drones were assigned before a sixth request returned 409 (T1, T3). |
| US4 – Flight simulation and tracking | Yes | Drone coordinates changed and ETA decreased (T4). |
| US5 – Request status and delivery | Yes | Assigned, En route and Delivered states were observed; the delivered notification appeared (T4). |
| US6 – First-aid kit type | Yes | Burns was selected in the browser and returned by the API (T1). |
| US7 – Operator dashboard | Yes | An active request and busy drone appeared automatically; cancellation was reflected by polling (T6). |
| US8 – Registration and login | Yes | Registration and login succeeded, and a database user ID was associated with a subsequent SOS; an incorrect password returned 401 (T8–T9). |
| US9 – Emergency cancellation | Yes | A confirmed cancellation returned 200, changed the request state and released its drone (T5). |

The table describes verified functional behavior in a local real-API test of the supplied main snapshot (commit `1d0cbfc`). The snapshot defaults to mock mode; the API switch was turned off only in an isolated QA copy, not committed to the project. External map tiles were unavailable in the initial full test, and a Leaflet navigation error was observed. In a subsequent screenshot retake using the same isolated real-API configuration, OpenStreetMap tiles loaded successfully. A quick regression test of the team-approved main branch is still pending the real-API configuration and map lifecycle fix. Team acceptance remains separate from these test results.

## 9.3 System Interfaces

The screenshots below are actual captures of the integrated browser application using the real local backend and disposable test data. Figures 9.1–9.4 and 9.7 were retaken with working OpenStreetMap tile access; Figures 9.5–9.6 retain the original login and registration evidence. Figure 9.2 explicitly shows the active On the way status during simulated flight. The retake used separate test requests and does not replace the original functional-test log.

![Figure 9.1 – SOS page with the Burns first-aid kit selected.](../screenshots/qa_sos.png)

![Figure 9.2 – Tracking page during simulated flight with On the way active.](../screenshots/qa_tracking.png)

![Figure 9.3 – Delivered state after the simulation reaches the requested location.](../screenshots/qa_delivered.png)

![Figure 9.4 – Operator dashboard displaying active and completed requests and drone statuses.](../screenshots/qa_dashboard.png)

![Figure 9.5 – Login page.](../screenshots/qa_login.png)

![Figure 9.6 – Registration page.](../screenshots/qa_register.png)

![Figure 9.7 – Cancelled emergency request.](../screenshots/qa_cancellation.png)

## 9.4 System Demonstration

1. Start a disposable database with five seeded drones, the FastAPI backend and the frontend. Use the real API rather than mock mode for the integrated demonstration.
2. Open the SOS page, permit geolocation or click a location on the map, and select the required first-aid kit (Figure 9.1).
3. Press SOS. A request is saved and the nearest available drone is assigned. The tracking page opens automatically.
4. Observe the status timeline, moving drone and decreasing ETA during the simulated flight (Figure 9.2). Upon arrival, the application displays Delivered (Figure 9.3).
5. Open the operator dashboard to monitor current requests, drone availability and battery levels. The dashboard polls every three seconds (Figure 9.4).
6. Demonstrate optional account registration and login (Figures 9.5–9.6) and verify that an authenticated SOS is associated with the user.
7. Create another request and cancel it during flight. Confirm the Cancelled state and verify that the drone becomes available again (Figure 9.7).

Chapter 10 records the detailed test outcomes and remaining limitations.
