# 5. Requirements Analysis

> Owner: Customer Representative  
> Template section: 5. Requirements Analysis (5.1–5.3)

## 5.1 Stakeholders

Table 5.1: SafeDrones Stakeholders and Needs

| Stakeholder | Role / Perspective | Primary Needs & Expectations |
| :--- | :--- | :--- |
| Emergency Users | People in emergencies requesting first aid | Fast SOS submission, simple location selection, clear status updates, and safe drone arrival. |
| Operators | Dispatchers monitoring live requests | Real-time queue visibility, fleet availability monitoring, accurate routing, and reliable status tracking. |
| Medical Staff / Hospitals | Clinical recipients and guidance sources | Appropriate kit selection for common emergencies and clear coordination when escalation is needed. |
| Drone Maintenance | Technical team keeping the fleet ready | Tracks battery level and available/busy status. |
| Regulators (SHGM) | Aviation compliance and oversight | Adherence to airspace rules, operational logging, and auditable dispatch records. |
| Team & Instructor | Project delivery and evaluation | Traceable requirements, clear documentation, and verified behavior aligned with the backlog. |

## 5.2 User Requirements

User requirements were gathered through team discussions between the Product Owner and Customer Representative, mapped to the project backlog and user stories.

Table 5.2: User Requirements Summary

| ID | User Requirement | Related Backlog / User Stories |
| :--- | :--- | :--- |
| UR-1 | Users can register, sign in, and submit an SOS request with their location. | Auth & SOS submission stories |
| UR-2 | Users can select a suitable first-aid kit before confirming dispatch. | Kit selection story |
| UR-3 | Users can track the assigned drone and cancel an active request if needed. | Live tracking & cancellation stories |
| UR-4 | Operators can monitor the fleet, assign/review requests, and handle outcomes. | Operator dashboard & dispatch stories |

## 5.3 Functional & Non-Functional Requirements

Table 5.3: Functional and Non-Functional Requirements

| ID | Type | Requirement Description | Verification / Notes |
| :--- | :--- | :--- | :--- |
| FR-1 | Functional | System allows users to register and authenticate into their accounts. | Auth flow verification |
| FR-2 | Functional | System captures user location via browser geolocation or map selection. | Map & location tests |
| FR-3 | Functional | System lets users choose an emergency kit and submit an SOS request. | End-to-end SOS test |
| FR-4 | Functional | System displays live drone status and map position to the user and operator. | Tracking view check |
| FR-5 | Functional | System manages request lifecycle statuses, including Pending, Assigned, En route, Delivered, Cancelled, and NoDrone. | State transition tests |
| FR-6 | Functional | System allows users to cancel an active request before completion. | Cancellation flow test |
| NFR-1 | Non-Functional | System UI remains responsive across desktop and mobile viewports. | Layout inspection |
| NFR-2 | Non-Functional | Core SOS submission and status updates respond promptly under normal load. | Response timing check |
| NFR-3 | Non-Functional | Authentication and API endpoints enforce access control and input validation. | Security review |
| NFR-4 | Non-Functional | System surfaces clear error messages when network or external services fail. | Error handling test |
| NFR-5 | Non-Functional | Codebase and documentation remain maintainable with structured modules. | Repo & PR review |
| NFR-6 | Non-Functional | Web client compatibility is verified on Chromium browsers. | Covered by test report |
