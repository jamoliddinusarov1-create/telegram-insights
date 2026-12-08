#!/usr/bin/env bash
# Ishga tushirish: backend build qilingan frontendni ham, API ni ham bitta portda beradi.
# Bo'sh portni o'zi tanlaydi (8000 band bo'lsa 8001, 8002...).
cd "$(dirname "$0")/backend"
source venv/bin/activate

PORT=$(python3 - <<'EOF'
import socket
for p in range(8000, 8050):
    s = socket.socket()
    try:
        s.bind(("127.0.0.1", p)); s.close(); print(p); break
    except OSError:
        pass
EOF
)
PORT=${PORT:-8000}

URL="http://127.0.0.1:$PORT"
( sleep 2; (xdg-open "$URL" 2>/dev/null || open "$URL" 2>/dev/null) ) &
echo "Ochilmoqda: $URL"
uvicorn main:app --host 127.0.0.1 --port "$PORT"