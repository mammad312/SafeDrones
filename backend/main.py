"""FastAPI app entry point. Owner: Dev 2. Ready.
Run: uvicorn main:app --reload   ->  http://localhost:8000/docs"""
import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import auth
from database import Base, engine
from routers import drones, requests
from simulation import simulation_loop


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    task = asyncio.create_task(simulation_loop())
    yield
    task.cancel()


app = FastAPI(title="SafeDrones API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(requests.router)
app.include_router(drones.router)
app.include_router(auth.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
