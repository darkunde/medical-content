import { NextResponse } from "next/server";
import { getClient, hasApiKey, TEXT_MODEL } from "@/lib/openai";
import { buildTranslationMessage } from "@/lib/prompts";
import { getLanguage } from "@/lib/languages";
import { getCurrentUser } from "@/lib/auth";
import { logEvent } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 60;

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

  const { contents, language } = body || {};
  if (!Array.isArray(contents) || contents.length === 0) {
    return NextResponse.json({ error: "'contents' must be a non-empty array." }, { status: 400 });
  }
  if (!getLanguage(language)) {
    return NextResponse.json({ error: "Unknown 'language' code." }, { status: 400 });
  }

  // English is the source language — nothing to translate.
  if (language === "en") {
    return NextResponse.json({ contents });
  }

  try {
    const client = getClient();

    const translated = await Promise.all(
      contents.map(async (piece) => {
        const completion = await client.chat.completions.create({
          model: TEXT_MODEL,
          temperature: 0.3,
          messages: [{ role: "user", content: buildTranslationMessage(piece.body || "", language) }],
        });
        return {
          ...piece,
          body: completion.choices[0]?.message?.content?.trim() || piece.body,
        };
      })
    );

    await logEvent({
      hospitalId: me.hospitalId,
      doctorId: me.id,
      type: "translate",
      meta: { language, count: translated.length },
    });

    return NextResponse.json({ contents: translated });
  } catch (err) {
    console.error("[translate] error:", err);
    const message = err?.error?.message || err?.message || "Translation failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
