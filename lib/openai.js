import OpenAI from "openai";

// Models can be overridden via env if you want to swap them later.
export const TRANSCRIBE_MODEL =
  process.env.OPENAI_TRANSCRIBE_MODEL || "whisper-1";
export const TEXT_MODEL = process.env.OPENAI_TEXT_MODEL || "gpt-4o";

const PLACEHOLDER = "sk-your-key-goes-here";

// Returns true only when a real-looking key is configured.
export function hasApiKey() {
  const key = process.env.OPENAI_API_KEY;
  return Boolean(key) && key !== PLACEHOLDER && key.startsWith("sk-");
}

// Lazily create a single OpenAI client. We do NOT create it at import time so
// the app can boot (and show a friendly "add your key" message) without a key.
let client = null;
export function getClient() {
  if (!hasApiKey()) {
    throw new Error(
      "OPENAI_API_KEY is missing. Copy .env.example to .env.local, paste your key, and restart the dev server."
    );
  }
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}
