# lifequest

Personal Wellness and Life Management Platform

## Getting started

You need Node.js 22.24 or newer and Docker (or any MongoDB you can connect to).

1. Install packages: `npm ci` (use this again after each `git pull`)
2. Create your settings: copy `server/.env.example` to `server/.env`, then set `SESSION_SECRET`
3. Start MongoDB: `docker compose up -d`
4. Start the app: `npm run dev`, then open http://localhost:5173

After creating your account, set `ALLOW_REGISTRATION=false` in `server/.env` to stop further sign-ups. Someone with an unused Circle invite link can still sign up.

To put the app online, follow [docs/deploy.md](docs/deploy.md).

Project rules and conventions are in [CLAUDE.md](CLAUDE.md). This repository is public: never commit personal data, credentials or `.env` files.
