import { NextResponse } from "next/server";
import { getClient, hasApiKey, TEXT_MODEL } from "@/lib/openai";
import { CONTENT_TYPES } from "@/lib/contentTypes";
import { SYSTEM_PROMPT, buildGenerationMessage } from "@/lib/prompts";
import { getCurrentUser } from "@/lib/auth";
import { createContentSession, logEvent } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 60;

// A short human title from the transcript's first words.
function titleFrom(transcript) {
  const words = transcript.trim().split(/\s+/);
  const head = words.slice(0, 7).join(" ");
  return head ? head + (words.length > 7 ? "…" : "") : "Untitled session";
}

export async function POST(request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  if (!hasApiKey()) {
    return NextResponse.json(
      { error: "No OpenAI API key configured. Add OPENAI_API_KEY to .env.local and restart." },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const transcript = (body?.transcript || "").trim();
  if (!transcript) {
    return NextResponse.json({ error: "A non-empty 'transcript' is required." }, { status: 400 });
  }

  try {
    const client = getClient();

    // Generate all 5 content types in parallel for speed.
    const contents = await Promise.all(
      CONTENT_TYPES.map(async (type) => {
        const completion = await client.chat.completions.create({
          model: TEXT_MODEL,
          temperature: 0.7,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: buildGenerationMessage(type.prompt, transcript) },
          ],
        });
        return {
          id: type.id,
          label: type.label,
          icon: type.icon,
          body: completion.choices[0]?.message?.content?.trim() || "",
        };
      })
    );

    // Persist to the hospital's history and record the metric event.
    const session = await createContentSession({
      hospitalId: me.hospitalId,
      doctorId: me.id,
      title: titleFrom(transcript),
      transcript,
      contents,
    });
    await logEvent({
      hospitalId: me.hospitalId,
      doctorId: me.id,
      type: "generate",
      meta: { pieces: contents.length, types: contents.map((c) => c.id) },
    });

    return NextResponse.json({ sessionId: session.id, contents });
  } catch (err) {
    console.error("[generate] error:", err);
    const message = err?.error?.message || err?.message || "Content generation failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
