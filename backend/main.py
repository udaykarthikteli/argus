import os
import sqlite3
import psycopg
from psycopg.rows import dict_row
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()
URL = os.getenv("DATABASE_URL")  # set = Neon, not set = SQLite

app = FastAPI(title="Argus")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", os.getenv("FRONTEND_URL", "")],
    allow_methods=["*"],
    allow_headers=["*"],
)

def query(sql, params=()):
    if URL:
        with psycopg.connect(URL, row_factory=dict_row) as conn:
            cur = conn.execute(sql.replace("?", "%s"), params)
            return cur.fetchall() if cur.description else []
    conn = sqlite3.connect("argus.db")
    conn.row_factory = sqlite3.Row
    with conn:
        rows = [dict(r) for r in conn.execute(sql, params).fetchall()]
    conn.close()
    return rows

ID = "SERIAL PRIMARY KEY" if URL else "INTEGER PRIMARY KEY"
query(f"""CREATE TABLE IF NOT EXISTS events (
    id {ID}, agent TEXT, task TEXT, status TEXT, tokens INT,
    cost REAL, time TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""")
for column in ("prompt", "response"):  # add new columns to older databases
    try:
        query(f"ALTER TABLE events ADD COLUMN {column} TEXT")
    except Exception:
        pass
query("CREATE TABLE IF NOT EXISTS calls (caller TEXT, callee TEXT)")
query(f"CREATE TABLE IF NOT EXISTS approvals (id {ID}, agent TEXT, action TEXT, decision TEXT DEFAULT 'pending')")

class Event(BaseModel):
    agent: str
    task: str
    status: str
    tokens: int = 0
    cost: float = 0.0
    prompt: str = ""
    response: str = ""

class Call(BaseModel):
    caller: str
    callee: str

class Approval(BaseModel):
    agent: str
    action: str

@app.post("/events")
def add_event(e: Event):
    return query(
        "INSERT INTO events (agent, task, status, tokens, cost, prompt, response) "
        "VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING *",
        (e.agent, e.task, e.status, e.tokens, e.cost, e.prompt[:1500], e.response[:1500]),
    )[0]

@app.get("/events")
def list_events():
    return query("SELECT id, agent, task, status, tokens, cost, time FROM events ORDER BY id DESC LIMIT 200")

@app.get("/events/{event_id}")
def event_detail(event_id: int):
    rows = query("SELECT * FROM events WHERE id = ?", (event_id,))
    return rows[0] if rows else {}

@app.get("/alerts")
def list_alerts():
    alerts, streak = [], {}
    for e in reversed(list_events()):
        agent, task = e["agent"], e["task"]
        if e["tokens"] > 3000:
            alerts.append(f"Token spike: {agent} used {e['tokens']} tokens")
        if e["status"] == "failed":
            alerts.append(f"Failure: {agent} failed to {task}")
        last, count = streak.get(agent, (None, 0))
        count = count + 1 if task == last else 1
        streak[agent] = (task, count)
        if count == 5:
            alerts.append(f"Possible loop: {agent} repeated '{task}' 5 times")
    return alerts[::-1][:8]

@app.post("/calls")
def add_call(c: Call):
    query("INSERT INTO calls (caller, callee) VALUES (?, ?)", (c.caller, c.callee))
    return c

@app.get("/graph")
def graph():
    return query("SELECT caller, callee, COUNT(*) AS count FROM calls GROUP BY caller, callee")

@app.post("/approvals")
def request_approval(a: Approval):
    query("INSERT INTO approvals (agent, action) VALUES (?, ?)", (a.agent, a.action))
    return a

@app.get("/approvals")
def list_approvals():
    return query("SELECT * FROM approvals ORDER BY id DESC LIMIT 5")

@app.post("/approvals/{item_id}/{decision}")
def decide(item_id: int, decision: str):
    if decision in ("approved", "rejected"):
        query("UPDATE approvals SET decision = ? WHERE id = ?", (decision, item_id))
    return {"ok": True}