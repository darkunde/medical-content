# MedVoice 🩺

Turn a doctor's voice note into **5 types of patient content**, in **6 Indian languages** — from one recording.

Record (or upload) audio → **Whisper** transcribes it → **GPT-4o** writes 5 content
pieces → translate them all into Hindi, Marathi, Malayalam, Telugu, Gujarati, or
keep English → edit, copy, or download each piece.

It's a real multi-hospital product: **doctor login**, **per-hospital data
isolation**, **saved session history**, a **usage-metrics dashboard** (the numbers
acquirers track), and a **no-key demo** so anyone can try it.

This is the MVP covering the Week 1–4 plan — plus the production-shaped pieces
(auth, database, metrics) — in a single, deployable app.

### Pages
| Path | What |
| ---- | ---- |
| `/login` | Sign in, or create a hospital account (you become its admin) |
| `/` | **Studio** — record/upload → transcript → 5 pieces → translate → history |
| `/metrics` | Usage dashboard: active doctors, patient reach, volume by type/language/specialty |
| `/team` | Admin adds other doctors to the hospital |
| `/demo` | Public demo with canned content — **no API key or login needed** |

---

## ⚡ Quick start (5 minutes)

> Requires **Node 18.17+** (Node 16 will not work). You have Node 20 via `nvm` —
> run `nvm use 20` first if your default is still 16.

```bash
cd "Desktop/Test Projects/medvoice"

# 1. Use a modern Node
nvm use 20            # or: nvm install 20 && nvm use 20

# 2. Install dependencies
npm install

# 3. Add your secrets
#    .env.local already exists with placeholders — open it and set:
#    OPENAI_API_KEY=sk-...   (get one at https://platform.openai.com/api-keys)
#    AUTH_SECRET=...         (any long random string; signs login cookies)

# 4. Run it
npm run dev
```

Open the URL it prints (usually <http://localhost:3000>; if that port is taken
it'll pick **3001/3002** — watch the terminal). Then:

1. Go to **`/demo`** to see the whole flow instantly — **no key, no login**.
2. Or **create a hospital account** at `/login`, paste your `OPENAI_API_KEY` into
   `.env.local`, restart, and use your own audio for real.

The app **boots without a key** — transcription/generation return a clear
"add your key" message until `OPENAI_API_KEY` is set.

> First run with no users? Just register at `/login` — the first account becomes
> your hospital's admin. Local data is stored in `.data/medvoice.json` (gitignored).

---

## 🔐 Important: why there's a backend (a change from the original plan)

The original brief said to call the OpenAI API directly from React with
`npm install openai`. **Don't do that** — anything in React ships to the browser,
so your secret API key would be visible to every visitor (and they could run up
your OpenAI bill). Whisper also rejects browser-origin calls for this reason.

Instead, this app keeps the key on the **server**. The browser talks to our own
API routes; only those routes (running on Vercel/Node) ever see the key:

```
Browser (React)  ──►  /api/transcribe ─┐
                      /api/generate    ├─►  OpenAI (key stays server-side)
                      /api/translate  ─┘
```

That's the only real deviation from the brief — everything else follows it.

---

## 🗺️ How this maps to the 4-week plan

| Week | Deliverable | Where it lives |
| ---- | ----------- | -------------- |
| 1 | Record/upload → transcript in <60s | `components/Recorder.js`, `app/api/transcribe/route.js` |
| 2 | Transcript → 5 content types on a dashboard | `app/api/generate/route.js`, `lib/contentTypes.js`, `components/ContentDashboard.js` |
| 3 | Translate all content into 6 languages | `app/api/translate/route.js`, `lib/languages.js` |
| 4 | Dashboard: login, history, edit, copy/download, demo to hospitals | `app/page.js`, `app/login/`, `app/demo/`, `components/ContentCard.js` |
| 4+ | Multi-hospital auth, DB, usage metrics | `lib/auth.js`, `lib/db.js`, `lib/metrics.js`, `app/metrics/`, `app/team/` |

See [ARCHITECTURE.md](ARCHITECTURE.md) for how auth, multi-tenancy, and metrics fit together.

The **5 content types** (`lib/contentTypes.js`) are chosen to match the business's
distribution channels: Podcast script, Patient article, Social posts, **WhatsApp
broadcast**, and **short Video/Reel script** (the last two feed the WhatsApp groups
and 470+ video network — the parts competitors can't copy).

Translation uses **Option A** from the brief (GPT-4o translates the finished
content). If Malayalam/Telugu quality needs work, swap `app/api/translate/route.js`
to Google Cloud Translation (Option B) — the rest of the app won't change.

---

## 💸 Cost (per the brief)

- **Whisper**: ~$0.006/min → a 10-min note costs well under ₹1.
- **GPT-4o**: a few cents per full 5-piece generation; translation a bit more.
- All usage is metered to YOUR OpenAI key.

---

## 🚀 Deploy to Vercel

Next.js deploys to Vercel with zero config:

1. Push this folder to a Git repo and import it in Vercel (or use the Vercel CLI).
2. In **Project → Settings → Environment Variables**, add `OPENAI_API_KEY` and a
   strong `AUTH_SECRET`.
3. Deploy. The API routes run as serverless functions; the key never reaches the browser.

> ⚠️ Microphone recording requires **HTTPS** (or `localhost`). Vercel gives you
> HTTPS automatically, so recording works in production.
>
> ⚠️ **Before a live deploy, swap the database.** The local JSON store
> (`lib/db.js`) does **not** persist on Vercel's ephemeral filesystem — accounts
> and history would reset. Point `lib/db.js` at Postgres/Supabase first (it's the
> only file that changes). For local dev and on-device demos, the JSON store is
> perfect as-is.

---

## ✅ Already built (beyond the original 4-week scope)

- **Multi-hospital auth** — register/login, scrypt-hashed passwords, signed
  httpOnly session cookies, route + middleware protection (`lib/auth.js`).
- **Per-hospital data isolation** — every query is scoped by `hospitalId`
  (`lib/db.js`).
- **Server-side session history** + a **Team** page for admins to add doctors.
- **Usage-metrics dashboard** — active doctors, estimated patient reach, content
  volume by type/language/specialty (`/metrics`, `lib/metrics.js`).
- **No-key demo** at `/demo` for hospital pitches.

## 🧱 Still to do before a paid rollout

1. **Production database** — swap the JSON store in `lib/db.js` for
   Postgres/Supabase (see the Vercel note above).
2. **Distribution** — WhatsApp Business API + syndication to the NXT Health /
   Health Commune network (the Premium tier differentiator).
3. **PII / medical-disclaimer handling** — a formal review step before publishing.
4. **Email invites / password reset** — currently an admin sets a temp password
   for each doctor manually.

---

## 📁 Project structure

```
medvoice/
├─ middleware.js             # redirects logged-out users to /login
├─ app/
│  ├─ layout.js              # shell + top nav (reads session)
│  ├─ page.js                # Studio: record → transcript → 5 pieces → translate
│  ├─ login/page.js          # sign in / create hospital account
│  ├─ demo/page.js           # public, no-key demo
│  ├─ metrics/page.js        # usage dashboard
│  ├─ team/page.js           # admin adds doctors
│  ├─ globals.css            # Tailwind + recorder animation
│  └─ api/
│     ├─ auth/{register,login,logout,me}/route.js
│     ├─ doctors/route.js    # list / add doctors (admin)
│     ├─ sessions/route.js   # hospital-scoped history
│     ├─ metrics/route.js    # aggregated metrics
│     ├─ transcribe/route.js # Whisper  (audio → text)
│     ├─ generate/route.js   # GPT-4o   (text → 5 pieces, saved)
│     └─ translate/route.js  # GPT-4o   (pieces → language)
├─ components/
│  ├─ Recorder.js            # MediaRecorder + file upload
│  ├─ TopBar.js              # nav + user menu + logout
│  ├─ ContentDashboard.js    # language selector + grid
│  ├─ ContentCard.js         # editable piece + copy/download
│  └─ LanguageSelector.js
├─ lib/
│  ├─ auth.js                # password hashing + signed session cookie
│  ├─ db.js                  # JSON data store (swap for Postgres in prod)
│  ├─ metrics.js             # metrics aggregation
│  ├─ demoData.js            # canned transcript + EN/HI content
│  ├─ openai.js              # server-side client + models
│  ├─ contentTypes.js        # the 5 prompts
│  ├─ prompts.js             # system + translation prompts
│  └─ languages.js           # the 6 languages
├─ .env.example              # copy to .env.local; set OPENAI_API_KEY + AUTH_SECRET
└─ ARCHITECTURE.md           # how it all fits together
```

---

Content is AI-generated — a doctor should review every piece before publishing.
