import json
import os
import random
import time
from urllib.request import Request, urlopen
from dotenv import load_dotenv

load_dotenv()
ARGUS = "https://argus-fawn-xi.vercel.app"  # no / at the end
GEMINI = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent"
GEMINI_HEADERS = {"x-goog-api-key": os.environ["GEMINI_API_KEY"], "Content-Type": "application/json"}
PRICE = 0.0004  # sample price per token (Gemini free tier costs nothing)

TASKS = [
    ("support-bot", "answer query", "A customer asks how long delivery takes. Write a 2-sentence reply."),
    ("finance-bot", "check expenses", "List 3 red flags in an employee expense report, one line each."),
    ("hr-bot", "screen resume", "In 2 sentences, what should an HR screener check first on a resume?"),
    ("it-bot", "reset password", "Give 3 short steps to help a user reset a forgotten password."),
    ("support-bot", "issue refund", "Write a 2-sentence apology for a delayed order and confirm a refund of Rs 499."),
]

def argus(path, data=None):
    body = json.dumps(data).encode() if data is not None else None
    request = Request(ARGUS + path, body, {"Content-Type": "application/json"})
    try:
        with urlopen(request, timeout=30) as response:
            return json.load(response)
    except OSError as error:
        print("Argus unreachable:", error)
        return None

def ask_gemini(prompt):
    body = {"contents": [{"parts": [{"text": prompt}]}]}
    request = Request(GEMINI, json.dumps(body).encode(), GEMINI_HEADERS)
    with urlopen(request, timeout=60) as response:
        reply = json.load(response)
    return reply["candidates"][0]["content"]["parts"][0]["text"], reply["usageMetadata"]["totalTokenCount"]

def wait_for_human(agent, action):
    argus("/approvals", {"agent": agent, "action": action})
    items = argus("/approvals") or []
    mine = next((a for a in items if a["agent"] == agent and a["action"] == action), None)
    if not mine:
        return "rejected"
    print(f"  {agent} is waiting for your decision on the dashboard...")
    for _ in range(60):  # wait up to about 3 minutes
        time.sleep(3)
        items = argus("/approvals") or []
        now = next((a for a in items if a["id"] == mine["id"]), None)
        if now and now["decision"] != "pending":
            return now["decision"]
    return "rejected"

def run(agent, task, prompt):
    print(f"{agent}: {task}")
    if task == "issue refund":
        argus("/calls", {"caller": "support-bot", "callee": "finance-bot"})
        if wait_for_human(agent, "Issue refund of Rs 499") != "approved":
            argus("/events", {"agent": agent, "task": task, "status": "rejected",
                              "prompt": prompt, "response": "Stopped: a human rejected this action."})
            print("  rejected by human, stopped")
            return
    try:
        text, tokens = ask_gemini(prompt)
        status = "success"
        print("  ", text[:100].replace("\n", " "))
    except Exception as error:
        text, tokens, status = f"Error: {error}", 0, "failed"
        print("  failed:", error)
    argus("/events", {"agent": agent, "task": task, "status": status,
                      "tokens": tokens, "cost": round(tokens * PRICE, 2),
                      "prompt": prompt, "response": text})
    argus("/calls", {"caller": agent, "callee": "gemini-model"})

while True:
    run(*random.choice(TASKS))
    time.sleep(8)