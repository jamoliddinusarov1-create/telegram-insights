#!/usr/bin/env bash
# Bir martalik tayyorlash: frontendni build qilib, backendga joylaydi + muhit o'rnatadi.
set -e
cd "$(dirname "$0")"

echo "== Frontend build =="
cd frontend
npm install
npm run build
cd ..

echo "== Frontendni backendga ko'chirish =="
rm -rf backend/static
cp -r frontend/dist backend/static

echo "== Backend muhiti =="
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

echo ""
echo "Tayyor! Endi ./start.sh ni ishga tushiring."
