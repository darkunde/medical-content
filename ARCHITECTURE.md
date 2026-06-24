# MedVoice — Architecture

A guided tour of how the app is wired, for whoever picks up the code next.

## The big picture

```
                         ┌────────────────────────── Browser (React) ──────────────────────────┐
                         │  /login   /demo   /   /metrics   /team                                │
                         └───────────────┬──────────────────────────────────────────────────────┘
                                         │  fetch() with httpOnly session cookie
                                         ▼
   middleware.js  ──(no cookie? redirect to /login)──►  Next.js API routes (server, Node runtime)
                                         │
                                         │  every route calls getCurrentUser() → verifies cookie
                                         ▼
                ┌────────────────────────┴─────────────────────────┐
                │                                                   │
          lib/db.js  (JSON file store, hospital-scoped)      lib/openai.js → OpenAI
          .data/medvoice.json                                (Whisper + GPT-4o)
```

Two ideas do most of the work:

1. **The key never leaves the server.** The browser only ever talks to our own
   API routes. Only those routes read `OPENAI_API_KEY`. (See the README for why
   this matters.)
2. **Every request is scoped to a hospital.** Each API route resolves the
   logged-in user from the cookie, then reads/writes only rows where
   `hospitalId` matches. That's the whole multi-tenant story.

## Authentication (`lib/auth.js`)

- **Passwords** are hashed with Node's `scrypt` (random per-user salt). We store
  `{salt, hash}`, never the password. Verify uses a timing-safe comparison.
- **Sessions** are a tiny signed token: `base64url(payload).hmacSHA256(payload)`,
  stored in an **httpOnly** cookie (`medvoice_session`). No server-side session
  table needed — the signature *is* the proof. Payload carries `uid`, `hid`
  (hospital), `role`, and an expiry.
- **`getCurrentUser()`** reads the cookie, verifies the HMAC + expiry, and loads
  the user. Every protected route/page calls it. This is the real enforcement.
- **`middleware.js`** is only a UX gate — it redirects cookie-less browser
  navigation to `/login`. It runs on the Edge runtime (no Node `crypto`), so it
  deliberately does *not* verify the signature; the API routes do that.

## Data model (`lib/db.js`)

| Entity | Key fields |
| ------ | ---------- |
| `hospital` | `id`, `name`, `avgGroupSize` |
| `user` (doctor) | `id`, `hospitalId`, `email`, `salt`, `hash`, `role` (`admin`\|`doctor`), `specialty` |
| `session` (content) | `id`, `hospitalId`, `doctorId`, `title`, `transcript`, `contents[]` |
| `event` (metric) | `id`, `hospitalId`, `doctorId`, `type` (`transcribe`\|`generate`\|`translate`), `meta`, `createdAt` |

All four live in one JSON file (`.data/medvoice.json`). Writes are serialized
through a promise queue and committed with a temp-file rename. **This is the one
file to replace with Postgres for production** — the function signatures are
already async, so callers don't change.

## Request flows

- **Transcribe** — `POST /api/transcribe` (multipart audio) → auth → Whisper →
  logs a `transcribe` event → returns `{ text }`.
- **Generate** — `POST /api/generate` `{transcript}` → auth → 5 GPT-4o calls in
  parallel (one per content type) → saves a content `session` → logs a
  `generate` event → returns `{ sessionId, contents }`.
- **Translate** — `POST /api/translate` `{contents, language}` → auth →
  per-piece GPT-4o translation → logs a `translate` event → returns `{contents}`.
- **History** — `GET/DELETE /api/sessions`, hospital-scoped (replaces the old
  localStorage list).
- **Metrics** — `GET /api/metrics` → `lib/metrics.js` aggregates sessions+events
  into headline stats, by-type, by-language, by-specialty, and 14-day activity.
- **Team** — `GET /api/doctors` (list), `POST /api/doctors` (admin adds a doctor).

## Metrics (`lib/metrics.js`)

Computes exactly what health-tech acquirers ask for:

- **Active doctors this month** — distinct `doctorId` across this month's events.
- **Estimated patient reach** — `#WhatsApp pieces × hospital.avgGroupSize`. An
  honest estimate tied to the real distribution model (the hospital's WhatsApp
  patient groups), and clearly labelled as an estimate in the UI.
- **Content volume by type / language / specialty** — counted from saved
  sessions (specialty is joined via each session's author).

## Demo mode (`/demo`, `lib/demoData.js`)

A fully offline experience: a canned hypertension transcript and five
pre-generated pieces in **English + Hindi**. No key, no auth, but every UI
affordance (edit, copy, download, language switch to Hindi) is live. The other
four languages are intentionally gated behind sign-in, since they need the API.

## What to change for production

1. **Persistence** — swap `lib/db.js` for Postgres/Supabase (ephemeral FS on
   Vercel won't keep the JSON file). Nothing else changes.
2. **Translation quality** — if Malayalam/Telugu need work, point
   `app/api/translate/route.js` at Google Cloud Translation (Option B).
3. **Distribution** — WhatsApp Business API + the NXT Health / Health Commune
   syndication network (the Premium tier).
4. **Secrets** — set a strong `AUTH_SECRET` and the `OPENAI_API_KEY` in the host
   dashboard, not in the repo.
