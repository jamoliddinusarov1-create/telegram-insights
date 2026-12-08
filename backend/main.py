"""FastAPI backend — Telegram Insights. Telethon asinxron tsiklda ishlaydi."""
import asyncio
import json
import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from telethon import TelegramClient
from telethon.errors import SessionPasswordNeededError
from dotenv import load_dotenv

import collector

HERE = os.path.dirname(os.path.abspath(__file__))
SESSION_PATH = os.path.join(HERE, "my_session")
ENV_PATH = os.path.join(HERE, ".env")
DATA_PATH = os.path.join(HERE, "report.json")
STATIC_DIR = os.path.join(HERE, "static")

load_dotenv(ENV_PATH)

app = FastAPI(title="Telegram Insights API")
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"],
)

STATE = {
    "client": None, "phone": None, "hash": None,
    "report": None, "collecting": False, "progress": [], "error": None,
}

# oldingi hisobot bo'lsa — yuklaymiz
if os.path.exists(DATA_PATH):
    try:
        with open(DATA_PATH, encoding="utf-8") as f:
            STATE["report"] = json.load(f)
    except Exception:
        pass


# ---------- modellar ----------
class Keys(BaseModel):
    api_id: str
    api_hash: str


class Phone(BaseModel):
    phone: str


class Code(BaseModel):
    code: str
    password: str | None = ""


# ---------- yordamchilar ----------
async def ensure_client(api_id, api_hash):
    if STATE["client"] is None:
        c = TelegramClient(SESSION_PATH, int(api_id), api_hash)
        await c.connect()
        STATE["client"] = c
    return STATE["client"]


async def run_collect():
    STATE["collecting"] = True
    STATE["error"] = None
    STATE["progress"] = []
    try:
        rep = await collector.collect(
            STATE["client"], progress=lambda s: STATE["progress"].append(s))
        STATE["report"] = rep
        with open(DATA_PATH, "w", encoding="utf-8") as f:
            json.dump(rep, f, ensure_ascii=False, default=str)
    except Exception as e:
        STATE["error"] = f"{type(e).__name__}: {e}"
        import traceback
        traceback.print_exc()
    finally:
        STATE["collecting"] = False


@app.on_event("startup")
async def startup():
    aid, ah = os.getenv("API_ID"), os.getenv("API_HASH")
    if aid and ah and aid.isdigit():
        try:
            await ensure_client(aid, ah)
        except Exception as e:
            print("Oldindan ulanish muammosi:", e)


# ---------- API ----------
@app.get("/api/status")
async def status():
    c = STATE["client"]
    authorized = await c.is_user_authorized() if c else False
    return {"has_client": c is not None, "authorized": authorized,
            "has_data": STATE["report"] is not None}


@app.post("/api/keys")
async def keys(k: Keys):
    await ensure_client(k.api_id, k.api_hash)
    with open(ENV_PATH, "w", encoding="utf-8") as f:
        f.write(f"API_ID={k.api_id}\nAPI_HASH={k.api_hash}\n")
    return await status()


@app.post("/api/send_code")
async def send_code(p: Phone):
    if not STATE["client"]:
        raise HTTPException(400, "Avval kalitlarni kiriting")
    STATE["phone"] = p.phone
    sent = await STATE["client"].send_code_request(p.phone)
    STATE["hash"] = sent.phone_code_hash
    return {"ok": True}


@app.post("/api/sign_in")
async def sign_in(c: Code):
    try:
        await STATE["client"].sign_in(STATE["phone"], c.code, phone_code_hash=STATE["hash"])
    except SessionPasswordNeededError:
        if not c.password:
            return {"need_password": True}
        await STATE["client"].sign_in(password=c.password)
    return {"ok": True}


@app.post("/api/collect")
async def collect_start():
    if not STATE["client"]:
        raise HTTPException(400, "Avval tizimga kiring")
    if not STATE["collecting"]:
        STATE["collecting"] = True
        asyncio.create_task(run_collect())
    return {"started": True}


@app.get("/api/collect_status")
async def collect_status():
    return {"collecting": STATE["collecting"], "progress": STATE["progress"],
            "has_data": STATE["report"] is not None, "error": STATE["error"]}


@app.get("/api/data")
async def data():
    return JSONResponse(STATE["report"] or {})


# ---------- frontend (build qilingan bo'lsa) ----------
if os.path.isdir(STATIC_DIR):
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")
