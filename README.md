# Telegram Insights

A clean, self-hosted dashboard that shows **everything Telegram knows about your own account** — profile, security, active sessions, privacy settings, contacts, your closest chats, and messaging analytics — in one beautiful interface.

Everything runs **locally on your machine**. Your data never leaves your computer.

> ⚠️ **Ethical use only.** This tool works **only with your own account**, using your own login. It is built for self-analysis and privacy awareness — not for accessing anyone else's data.

---

## ✨ Features

- **Overview** — key numbers at a glance (contacts, chats, devices, 2FA status, messages sent).
- **Security** — active sessions (device, app, IP, country), connected websites, 2FA, account self-destruct timer.
- **Privacy** — who can see your phone, last seen, photo, calls, forwards, and group invites.
- **Contacts** — full, searchable contact list with mutual-contact flags.
- **Top peers** — your most-contacted people, bots, groups, and channels (ranked by Telegram itself).
- **Chats** — groups and channels you belong to, folders, and drafts.
- **Analytics** — activity by hour and weekday, your most-active chats, most-used words and emojis.
- **Extras** — sticker sets, saved GIFs, favorites, Telegram Stars, archived stories.
- **Multi-language** — English, Russian, Uzbek.
- **Light / dark theme.**

---

## 🛠 Tech stack

| Layer | Technology |
|-------|-----------|
| Backend | Python, **FastAPI**, **Telethon** (MTProto), Pydantic |
| Frontend | **React**, **TypeScript**, **Vite**, **Tailwind CSS**, Recharts |
| Data | Telegram Client API (your own account) |

**Architecture:** the backend collects data from Telegram and exposes a small JSON API; the frontend consumes it and renders the dashboard. Clean separation between data and presentation.

```
telegram-insights/
├── backend/            FastAPI + Telethon
│   ├── main.py         API endpoints, live progress
│   ├── collector.py    data collection logic
│   └── requirements.txt
└── frontend/           React + TypeScript + Vite + Tailwind
    └── src/
        ├── components/ UI, panels, charts
        ├── lib/        api client, i18n (en/ru/uz)
        └── types.ts    API contract (TypeScript)
```

---

## 📋 Prerequisites

- **Python 3.10+**
- **Node.js 18+**
- Telegram **API credentials** (`api_id` and `api_hash`) — free, from <https://my.telegram.org> → **API development tools**.

---

## 🚀 Getting started (recommended)

### 1. Build (one time)

```bash
chmod +x build.sh start.sh
./build.sh
```

On **Windows**, double-click `build.bat`.

This installs the frontend, builds it, copies it into the backend, and sets up the Python environment.

### 2. Run

```bash
./start.sh
```

On **Windows**, run `start.bat`. Your browser opens automatically (e.g. `http://127.0.0.1:8000`). The script picks a free port automatically.

### 3. Use

In the browser:

1. Enter your `api_id` and `api_hash` (one time).
2. Enter your phone number → type the code Telegram sends you (and your 2FA password, if set).
3. Click **"Refresh data"** — collection runs with live progress, then everything appears in the tabs.

Use the language selector and theme toggle in the top-right corner.

---

## 🧑‍💻 Development mode (hot reload)

Run the backend and frontend as two separate servers:

```bash
# backend
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# frontend
cd ../frontend && npm install

# start both (from the project root)
cd .. && ./start-dev.sh
```

- Backend: `http://127.0.0.1:8000`
- Frontend (Vite, with `/api` proxy): `http://localhost:5173`

---

## 🔒 Privacy & security

- The server binds to `127.0.0.1` only — it is **not** reachable from the network.
- `.env`, `*.session`, and `report.json` are git-ignored and never leave your machine.
- **Never share your `my_session.session` file** — it grants full access to your account.
- Exported data may contain other people's phone numbers (your contacts). Keep it to yourself.

> **Note for Brave users:** Brave's Shields may block requests to `localhost`. If you see "Failed to fetch", turn Shields off for this site, or open the page in Chromium/Chrome.

---

## 📄 License

Released under the **MIT License**. See `LICENSE`.

---

## ⚠️ Disclaimer

This project is for **personal, educational use on your own Telegram account only**. Do not use it to collect, profile, or access data belonging to other people. You are responsible for complying with Telegram's Terms of Service and the laws of your country.