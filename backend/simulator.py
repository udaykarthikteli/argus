import json
import random
import time
from urllib.request import Request, urlopen

BASE = "https://argus-fawn-xi.vercel.app"  # no / at the end

AGENTS = {
    "finance-bot": ["process invoice", "check expenses"],
    "hr-bot": ["screen resume", "schedule interview"],
    "it-bot": ["reset password", "triage ticket"],
    "support-bot": ["answer query", "issue refund"],
}
CALLS = [
    ("support-bot", "finance-bot"), ("support-bot", "it-bot"),
    ("hr-bot", "it-bot"), ("finance-bot", "payments-tool"),
    ("it-bot", "ticket-tool"),
]

def send(path, data):
    request = Request(BASE + path, json.dumps(data).encode(), {"Content-Type": "application/json"})
    try:
        urlopen(request, timeout=20).close()
        print("sent", path, data)
    except OSError as error:
        print("failed", path, error)

while True:
    agent = random.choice(list(AGENTS))
    task = random.choice(AGENTS[agent])
    tokens = random.randint(300, 2000)
    if random.random() < 0.1:  # token spike
        tokens *= 10

    event = {
        "agent": agent,
        "task": task,
        "status": random.choices(["success", "running", "failed"], [7, 2, 1])[0],
        "tokens": tokens,
        "cost": round(tokens * 0.0004, 2),
    }

    repeats = 5 if random.random() < 0.05 else 1  # fake a stuck loop
    for _ in range(repeats):
        send("/events", event)

    caller, callee = random.choice(CALLS)
    send("/calls", {"caller": caller, "callee": callee})

    if task == "issue refund":
        send("/approvals", {"agent": agent, "action": "Issue refund"})

    time.sleep(3)
