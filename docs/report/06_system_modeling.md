# 6. System Modeling

## 6.1 Context Diagram

The context diagram defines SafeDrones at the center of the system boundary and maps its interactions with primary users and external services. Emergency users send SOS requests and follow the delivery, while operators monitor all requests and the drone fleet. External dependencies include OpenStreetMap for map tiles and the browser Geolocation API for capturing the incident location. The drone fleet is simulated inside the system for the MVP.

![Figure 6.1 – SafeDrones context diagram.](../diagrams/context_diagram.png)

*Figure 6.1 – SafeDrones context diagram.*

## 6.2 Use Case Diagram

The use case diagram captures the core capabilities of SafeDrones. Key use cases are Register / Log in, Send SOS, Track Drone, Cancel Request and Monitor Requests and Drone Fleet. Send SOS always includes providing a location and choosing a first-aid kit, and Cancel Request extends Track Drone because a request can only be cancelled while it is being delivered.

![Figure 6.2 – SafeDrones use case diagram.](../diagrams/use_case_diagram.png)

*Figure 6.2 – SafeDrones use case diagram.*

## 6.3 Use Case Descriptions

*Table 6.1 – Use case description: Send SOS.*

| Field | Description |
| :--- | :--- |
| Actor | Emergency User |
| Preconditions | The SOS page is open and the location is detected by the browser or selected on the map. Login is optional. |
| Main Flow | The user confirms the location, selects a first-aid kit and presses SOS. The system saves the request and assigns the nearest available drone, then opens the tracking page. |
| Alternative Flows | If the coordinates or kit type are invalid, the system returns an error (400) and no request is created. If no drone is available, the request is saved as `NoDrone` and the user sees an error message (409). |
| Postconditions | A saved SOS request with status `Assigned` (or `NoDrone`) that is visible to operators on the dashboard. |

*Table 6.2 – Use case description: Track Drone.*

| Field | Description |
| :--- | :--- |
| Actor | Emergency User / Operator |
| Preconditions | An SOS request has been assigned to a drone. |
| Main Flow | The client polls the request every 2 seconds and shows the simulated drone's position, ETA and status on the map until the status becomes `Delivered`. |
| Alternative Flows | While the request is `Assigned` or `En route`, the user can cancel it; the status becomes `Cancelled` and the drone becomes available again. If the server cannot be reached, the page shows an error and keeps the last known state. |
| Postconditions | The user and operators see the final status (`Delivered` or `Cancelled`), and polling stops. |

## 6.4 Sequence Diagrams

The sequence models describe runtime coordination across the client, backend, database and simulation. For Send SOS (Figure 6.3), the React frontend gets the location, sends `POST /api/requests`, and the backend validates the input, saves the request and selects the nearest available drone. For Track Drone (Figure 6.4), the background simulation moves drones once per second while the frontend polls the request every 2 seconds to show movement and status changes.

![Figure 6.3 – Sequence diagram: Send SOS.](../diagrams/sequence_send_sos.png)

*Figure 6.3 – Sequence diagram: Send SOS.*

![Figure 6.4 – Sequence diagram: Track Drone.](../diagrams/sequence_track_drone.png)

*Figure 6.4 – Sequence diagram: Track Drone.*
*Note: Figures 6.1–6.4 were created with AI assistance and reviewed by the team.*
