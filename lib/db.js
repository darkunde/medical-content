// ---------------------------------------------------------------------------
// MedVoice data layer
// ---------------------------------------------------------------------------
// A small, dependency-free persistence layer backed by a single JSON file.
// It runs immediately with ZERO setup, which is perfect for local dev and the
// hospital pilot demo.
//
// ⚠️  Production note: a JSON file does NOT persist on serverless hosts like
// Vercel (the filesystem is ephemeral/read-only). For the real multi-hospital
// rollout, replace the body of this module with a Postgres/Supabase client —
// every other file talks to the named functions below, so this is the ONLY
// file you need to change. The function signatures are async on purpose so the
// swap is drop-in.
// ---------------------------------------------------------------------------
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

const DATA_DIR = process.env.MEDVOICE_DATA_DIR || path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "medvoice.json");
const EMPTY = { hospitals: [], users: [], sessions: [], events: [] };

// Serialize writes so concurrent requests don't clobber the file.
let writeChain = Promise.resolve();

async function ensureFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_FILE);
  } catch {
    await fs.writeFile(DB_FILE, JSON.stringify(EMPTY, null, 2));
  }
}

async function readDb() {
  await ensureFile();
  try {
    return { ...EMPTY, ...JSON.parse(await fs.readFile(DB_FILE, "utf8")) };
  } catch {
    return { ...EMPTY };
  }
}

async function writeDb(db) {
  await ensureFile();
  const tmp = `${DB_FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, DB_FILE); // atomic-ish swap
}

// Run a mutation against the DB with the write queue held.
function mutate(fn) {
  const next = writeChain.then(async () => {
    const db = await readDb();
    const result = await fn(db);
    await writeDb(db);
    return result;
  });
  writeChain = next.catch(() => {}); // keep the chain alive on error
  return next;
}

export function newId(prefix = "id") {
  return `${prefix}_${crypto.randomBytes(9).toString("hex")}`;
}

const nowIso = () => new Date().toISOString();

// ---------------------------------------------------------------- hospitals
export async function createHospital({ name, avgGroupSize = 250 }) {
  return mutate(async (db) => {
    const hospital = { id: newId("hosp"), name, avgGroupSize, createdAt: nowIso() };
    db.hospitals.push(hospital);
    return hospital;
  });
}

export async function getHospital(id) {
  const db = await readDb();
  return db.hospitals.find((h) => h.id === id) || null;
}

export async function updateHospital(id, patch) {
  return mutate(async (db) => {
    const h = db.hospitals.find((x) => x.id === id);
    if (!h) return null;
    Object.assign(h, patch);
    return h;
  });
}

// -------------------------------------------------------------------- users
export async function findUserByEmail(email) {
  const db = await readDb();
  return db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase()) || null;
}

export async function getUser(id) {
  const db = await readDb();
  return db.users.find((u) => u.id === id) || null;
}

export async function createUser({ hospitalId, name, email, specialty, role, salt, hash }) {
  return mutate(async (db) => {
    const user = {
      id: newId("user"),
      hospitalId,
      name,
      email,
      specialty: specialty || "General",
      role: role || "doctor",
      salt,
      hash,
      createdAt: nowIso(),
    };
    db.users.push(user);
    return user;
  });
}

export async function listUsers(hospitalId) {
  const db = await readDb();
  return db.users.filter((u) => u.hospitalId === hospitalId);
}

// ---------------------------------------------------------- content sessions
export async function createContentSession({ hospitalId, doctorId, title, transcript, contents }) {
  return mutate(async (db) => {
    const session = {
      id: newId("sess"),
      hospitalId,
      doctorId,
      title,
      transcript,
      contents,
      createdAt: nowIso(),
    };
    db.sessions.unshift(session);
    return session;
  });
}

export async function listContentSessions(hospitalId) {
  const db = await readDb();
  return db.sessions
    .filter((s) => s.hospitalId === hospitalId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function getContentSession(hospitalId, id) {
  const db = await readDb();
  return db.sessions.find((s) => s.id === id && s.hospitalId === hospitalId) || null;
}

export async function deleteContentSession(hospitalId, id) {
  return mutate(async (db) => {
    const before = db.sessions.length;
    db.sessions = db.sessions.filter((s) => !(s.id === id && s.hospitalId === hospitalId));
    return db.sessions.length < before;
  });
}

// -------------------------------------------------------------- metric events
// type: "transcribe" | "generate" | "translate"
export async function logEvent({ hospitalId, doctorId, type, meta }) {
  return mutate(async (db) => {
    const event = {
      id: newId("evt"),
      hospitalId,
      doctorId,
      type,
      meta: meta || {},
      createdAt: nowIso(),
    };
    db.events.push(event);
    return event;
  });
}

export async function listEvents(hospitalId) {
  const db = await readDb();
  return db.events.filter((e) => e.hospitalId === hospitalId);
}
