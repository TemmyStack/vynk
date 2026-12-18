# Vynk Messaging Application

Vynk is a full-stack real-time messaging platform built with Node.js, Express, Socket.IO, PostgreSQL, WebRTC, Web Crypto E2EE, and optional Gemini AI assistance.

## Implemented Features (Phases 1–10)
- **Real-time messaging, presence & typing indicators** (Socket.IO)
- **User registration & JWT authentication** (`bcryptjs` + `jsonwebtoken`)
- **PostgreSQL persistence** (`users`, `conversations`, `conversation_participants`, `conversation_keys`, `messages`, `message_reactions`, `statuses`, `status_views`)
- **Private 1-to-1 chats, group chats, member management, Contacts & Archive views**
- **Media & document sharing + voice notes** (`multer` with MIME allowlist & 15 MB limit)
- **Message reactions, inline editing, soft deletion & search**
- **24-hour Status updates, view counts, read receipts (`✓` / `✓✓`) & notifications**
- **1-to-1 Voice & Video calls** (WebRTC + Socket.IO signaling)
- **Browser-side End-to-End Encryption (E2EE)** (`ECDH P-256` + `HKDF-SHA-256` + `AES-GCM-256`)
- **AI Assistant (`✨`)** (Smart Replies, Chat Summary, Draft Tone Rewriting via `@google/genai` `gemini-4-hydrogen` when `GEMINI_API_KEY` is set, with local fallback)
- **Production hardening**: Security headers (CSP, HSTS on HTTPS, `nosniff`), authenticated `/uploads` access with magic-byte verification, origin-checked CORS, gzip JSON compression, auth/AI/upload rate limiting, graceful shutdown, Docker/Render deployment configs, and automated test suite.

## Setup & Running Locally
1. Copy `.env.example` to `.env` and configure:
   - `DATABASE_URL` (PostgreSQL connection string)
   - `DATABASE_SSL` (`true` for managed cloud PostgreSQL requiring SSL)
   - `JWT_SECRET` (random string >= 16 characters; placeholder values are rejected when `NODE_ENV=production`)
   - `CORS_ORIGIN` (optional comma-separated origins; defaults to same-origin only in production)
   - `TRUST_PROXY` (`1` by default behind reverse proxies)
   - `GEMINI_API_KEY` (optional, enables Gemini 4 Hydrogen in `/api/ai/assist`)
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start PostgreSQL and run the server:
   ```bash
   npm start
   ```
4. Open `http://localhost:3000`.

## Running Tests
Start PostgreSQL and the Vynk server (`npm start`), then run:
```bash
npm test
```

## Deployment Options
- **Docker Compose (App + PostgreSQL 17):**
  ```bash
  docker compose up --build -d
  ```
- **Render Blueprint:** Push the repository to GitHub and deploy directly using `render.yaml` (provisions both the Node web service and PostgreSQL database; set `GEMINI_API_KEY` in the Render dashboard if desired).
  - Note: For production uploads over restarts on stateless platforms, mount persistent disk storage at `/app/uploads` or swap `multer` disk storage for S3/R2 object storage.
