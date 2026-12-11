import json
import random
import time
from urllib.request import Request, urlopen

API = "https://argus-fawn-xi.vercel.app/events"

AGENTS = {
    "finance-bot": ["process invoice", "check expenses"],
    "hr-bot": ["screen resume", "schedule interview"],
    "it-bot": ["reset password", "triage ticket"],
    "support-bot": ["answer query", "issue refund"],
}

while True:
    agent = random.choice(list(AGENTS))
    tokens = random.randint(300, 2000)
    if random.random() < 0.1:  # occasional token spike
        tokens *= 10

    event = {
        "agent": agent,
        "task": random.choice(AGENTS[agent]),
        "status": random.choices(["success", "running", "failed"], [7, 2, 1])[0],
        "tokens": tokens,
        "cost": round(tokens * 0.0004, 2),  # sample price
    }

    request = Request(API, json.dumps(event).encode(), {"Content-Type": "application/json"})
    urlopen(request)
    caller, callee = random.choice([
        ("support-bot", "finance-bot"), ("support-bot", "it-bot"),
        ("hr-bot", "it-bot"), ("finance-bot", "payments-tool"),
        ("it-bot", "ticket-tool"),
    ])
    body = json.dumps({"caller": caller, "callee": callee}).encode()
    urlopen(Request(API.replace("/events", "/calls"), body, {"Content-Type": "application/json"}))
    if random.random() < 0.05:  # fake a stuck loop
        for _ in range(4):
            urlopen(request)
    print(event)
    time.sleep(2)