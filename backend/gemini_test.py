import json
import os
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from dotenv import load_dotenv

load_dotenv()
key = os.environ.get("GEMINI_API_KEY", "")
print("Key length:", len(key), "| starts with:", key[:4])

BASE = "https://generativelanguage.googleapis.com/v1beta"
HEADERS = {"x-goog-api-key": key, "Content-Type": "application/json"}

def call(url, body=None):
    data = json.dumps(body).encode() if body else None
    try:
        return json.load(urlopen(Request(url, data, HEADERS)))
    except HTTPError as e:
        print("Google says:", e.read().decode()[:500])
        raise SystemExit(1)

models = call(BASE + "/models")["models"]
flash = [m["name"] for m in models
         if "flash" in m["name"] and "generateContent" in m["supportedGenerationMethods"]]
print("Flash models:", flash[:8])

MODEL = "models/gemini-flash-lite-latest"  # light, text-only model from your list
body = {"contents": [{"parts": [{"text": "Reply in one short sentence: what is a refund?"}]}]}
reply = call(f"{BASE}/{MODEL}:generateContent", body)
print(reply["candidates"][0]["content"]["parts"][0]["text"])
print("Tokens used:", reply["usageMetadata"]["totalTokenCount"])