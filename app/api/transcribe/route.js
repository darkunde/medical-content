import { NextResponse } from "next/server";
import { toFile } from "openai";
import { getClient, hasApiKey, TRANSCRIBE_MODEL } from "@/lib/openai";
import { getCurrentUser } from "@/lib/auth";
import { logEvent } from "@/lib/db";

// Audio + the OpenAI SDK need the Node.js runtime (not Edge).
export const runtime = "nodejs";
// Allow up to 60s — a 10-minute recording can take a moment to transcribe.
export const maxDuration = 60;

// Whisper accepts files up to 25 MB.
const MAX_BYTES = 25 * 1024 * 1024;

export async function POST(request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  if (!hasApiKey()) {
    return NextResponse.json(
      { error: "No OpenAI API key configured. Add OPENAI_API_KEY to .env.local and restart." },
      { status: 503 }
    );
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart/form-data with an 'audio' field." }, { status: 400 });
  }

  const file = formData.get("audio");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No audio file received." }, { status: 400 });
  }
  if (file.size === 0) {
    return NextResponse.json({ error: "The audio file is empty." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Audio is larger than 25 MB. Please record a shorter clip or compress the file." },
      { status: 413 }
    );
  }

  try {
    const client = getClient();
    const buffer = Buffer.from(await file.arrayBuffer());
    const upload = await toFile(buffer, file.name || "recording.webm", {
      type: file.type || "audio/webm",
    });

    const result = await client.audio.transcriptions.create({
      file: upload,
      model: TRANSCRIBE_MODEL,
    });

    await logEvent({
      hospitalId: me.hospitalId,
      doctorId: me.id,
      type: "transcribe",
      meta: { bytes: file.size },
    });

    return NextResponse.json({ text: result.text });
  } catch (err) {
    console.error("[transcribe] error:", err);
    const message = err?.error?.message || err?.message || "Transcription failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
