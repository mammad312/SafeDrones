# 6. System Modeling

> Owner: Customer Representative  
> Template section: 6. System Modeling (6.1–6.4)  
> Status: Draft pending diagram PNG uploads in `docs/diagrams/`

## 6.1 Context Diagram

The context diagram defines SafeDrones at the center of the system boundary and maps its interactions with primary users and external services. Emergency Users and Operators interact with the platform to initiate, monitor, and coordinate emergency deliveries. External dependencies include OpenStreetMap for map rendering and browser geolocation for capturing the incident location.

<!-- Pending PNG export: add ![Figure 6.1: SafeDrones Context Diagram](../diagrams/context_diagram.png) once uploaded. -->

## 6.2 Use Case Diagram

The use case diagram captures the core capabilities supported by SafeDrones across account and dispatch workflows. Key use cases include Register/Login, Send SOS, Choose Kit, Track Drone, Cancel Request, and Monitor Fleet. Each capability links user-facing actions with operator oversight so emergency requests remain traceable from submission to completion.

<!-- Pending PNG export: add ![Figure 6.2: SafeDrones Use Case Diagram](../diagrams/use_case_diagram.png) once uploaded. -->

## 6.3 Use Case Descriptions

Table 6.1: Use Case Description for Send SOS

| Field | Description |
| :--- | :--- |
| Actor | Emergency User |
| Preconditions | The user has an active session and location access is available or selectable on the map. |
| Main Flow | The user opens the SOS flow, confirms location, selects a first-aid kit, and submits the request for dispatch assignment. |
| Alternative Flows | If the user aborts before confirmation, the request is marked `Cancelled`; if no drone is available, the system records `NoDrone` and notifies the user/operator. |
| Postconditions | A persisted SOS request is created with its initial status and made visible to operators. |

Table 6.2: Use Case Description for Track Drone

| Field | Description |
| :--- | :--- |
| Actor | Emergency User / Operator |
| Preconditions | An SOS request has been assigned to a drone with an active delivery route. |
| Main Flow | The client polls status updates and renders simulated or live drone progress along the route until arrival. |
| Alternative Flows | If the request is cancelled or telemetry is temporarily interrupted, the interface displays the latest recorded state and retry guidance. |
| Postconditions | Stakeholders see up-to-date delivery progress through completion (`Delivered`) or exception handling. |

## 6.4 Sequence Diagrams

The sequence models describe runtime coordination across the client, backend, database, and drone assignment logic. For `Send SOS`, the flow moves from `User -> React -> API -> DB -> nearest drone` to validate inputs, persist the request, and select an eligible drone. For `Track Drone`, the client uses polling combined with simulation updates to reflect movement and status transitions reliably.

<!-- Pending PNG export: add sequence diagram PNGs under ../diagrams/ once uploaded. -->
