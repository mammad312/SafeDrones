# 6. System Modeling

> **Owner:** Customer Representative  
> **Template section:** 6. System Modeling (6.1–6.4)  
> Write in English, full sentences, no sample text from the template. Delete the hints (lines starting with 💡) when done.

💡 Diagrams go to ../diagrams/ as PNG (draw.io or PlantUML). Each figure: number + caption + 2–3 sentences of explanation.

## 6.1 Context Diagram
💡 Actors: User, Operator; external: OpenStreetMap, browser geolocation; system: SafeDrones.

## 6.2 Use Case Diagram
💡 Send SOS, Choose Kit, Track Drone, Cancel Request, Register/Login, Monitor Fleet.

## 6.3 Use Case Descriptions
💡 Table per main use case: actor, preconditions, main flow, alternative flows, postconditions. At least for "Send SOS" and "Track Drone".

## 6.4 Sequence Diagrams
💡 "Send SOS" (User → React → API → DB → nearest drone) and "Track Drone" (polling + simulation).
