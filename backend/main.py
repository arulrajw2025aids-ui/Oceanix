from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth_router, prediction_router, vessel_router, market_router, fishing_pressure_router, environment_router, migration_router, ocean_data_router, datadocked_router, gfw_router, demo_router, marine_router, prohibition_router, chat_router
from app.database import Base, engine
import asyncio
import json
import random

app = FastAPI(title="OCEANIX API", description="Smart Marine Data Intelligence API")

@app.on_event("startup")
async def startup_event():
    Base.metadata.create_all(bind=engine)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For dev, allow all. Change in prod.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(prediction_router.router)
app.include_router(vessel_router.router)
app.include_router(market_router.router)
app.include_router(fishing_pressure_router.router)
app.include_router(environment_router.router)
app.include_router(migration_router.router)
app.include_router(ocean_data_router.router)
app.include_router(datadocked_router.router)
app.include_router(gfw_router.router)
app.include_router(demo_router.router)
app.include_router(marine_router.router)
app.include_router(prohibition_router.router)
app.include_router(chat_router.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to OCEANIX API. Systems Online."}

@app.get("/api", include_in_schema=False)
def api_root():
    return {"status": "ok", "health": "/api/health", "docs": "/docs"}

@app.get("/api/health")
def health_check():
    return {"status": "ok"}

# WebSocket Manager for Live Vessels
class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()

@app.websocket("/ws/vessels")
async def websocket_vessels(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # In a real app, this would listen to a pub/sub or DB changes.
            # Here, we'll just wait, as the background task will handle the broadcasting.
            await asyncio.sleep(10)
    except WebSocketDisconnect:
        manager.disconnect(websocket)
