#!/usr/bin/env bash
# Dasturlash rejimi: backend (reload) + frontend (Vite) birga. http://localhost:5173
cd "$(dirname "$0")"

( cd backend && source venv/bin/activate && uvicorn main:app --reload --port 8000 ) &
BACK=$!
trap "kill $BACK 2>/dev/null" EXIT

cd frontend
npm run dev
