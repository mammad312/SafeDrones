"""Creates the database and 5 test drones. Owner: Dev 3. Run: python seed.py"""
from database import Base, SessionLocal, engine
from models import Drone

DRONES = [
    # TODO (Dev 3): check coordinates, all from TECHNICAL_PLAN.md section 5
    ("SD-01", 39.9760, 32.7450),  # OSTIM
    ("SD-02", 39.9334, 32.8597),  # Kizilay
    ("SD-03", 39.8900, 32.7000),  # Umitkoy
    ("SD-04", 39.9800, 32.8600),  # Kecioren
    ("SD-05", 39.9200, 32.8000),  # Balgat
]


def main() -> None:
    Base.metadata.drop_all(engine)   # fresh DB every time — handy before the demo
    Base.metadata.create_all(engine)
    db = SessionLocal()
    for name, lat, lng in DRONES:
        db.add(Drone(name=name, lat=lat, lng=lng, status="available", battery=100))
    db.commit()
    db.close()
    print(f"Seeded {len(DRONES)} drones.")


if __name__ == "__main__":
    main()
