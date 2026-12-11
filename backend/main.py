from datetime import datetime, timezone
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Argus")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

events = []  # temporary storage; database comes later

class Event(BaseModel):
    agent: str
    task: str
    status: str  # running, success, failed
    tokens: int = 0
    cost: float = 0.0

@app.post("/events")
def add_event(event: Event):
    record = event.model_dump()
    record["time"] = datetime.now(timezone.utc).isoformat()
    events.append(record)
    return record

@app.get("/events")
def list_events():
    return events