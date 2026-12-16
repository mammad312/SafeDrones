# 7. System Architecture and Design

> **Owner:** Dev 2 (+ Dev 3 for models)  
> **Template section:** 7. System Architecture and Design  
> Write in English, full sentences, no sample text from the template. Delete the hints (lines starting with 💡) when done.


## 7.1 System Architecture
💡 Client–server, 3 layers: React SPA → FastAPI REST → SQLite; background simulation task. Add a diagram.

## 7.2 Structural Models
### 7.2.1 Class Diagram
💡 User, Drone, EmergencyRequest + relations (Dev 3).
### 7.2.2 Inheritance (Generalization)
💡 e.g. User with role user/operator, or SQLAlchemy Base → models. If not really used, say so honestly.
### 7.2.3 Aggregation / Composition
💡 EmergencyRequest — Drone (association), User — EmergencyRequest (1..*).

## 7.3 Behavioral Models
### 7.3.1 Event-Driven Model
💡 Simulation tick every 1 s; frontend polling every 2 s.
### 7.3.2 State Diagram
💡 Request: Created → Assigned → En route → Delivered / Cancelled; Created → NoDrone. Drone: available ↔ busy.
