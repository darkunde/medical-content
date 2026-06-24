"use client";

import { useState } from "react";
import Link from "next/link";
import ContentDashboard from "@/components/ContentDashboard";
import { DEMO_TRANSCRIPT, DEMO_CONTENTS, DEMO_LANGUAGES } from "@/lib/demoData";
import { getLanguage } from "@/lib/languages";

export default function DemoPage() {
  const [loaded, setLoaded] = useState(false);
  const [language, setLanguage] = useState("en");
  const [note, setNote] = useState("");

  const contents = DEMO_CONTENTS[language] || DEMO_CONTENTS.en;

  function onLanguageChange(code) {
    if (DEMO_LANGUAGES.includes(code)) {
      setLanguage(code);
      setNote("");
    } else {
      const name = getLanguage(code)?.label || code;
      setNote(
        `This demo ships with English and Hindi pre-generated. To translate into ${name} (and Marathi, Malayalam, Telugu, Gujarati), sign in and add an OpenAI key.`
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <strong>Demo mode.</strong> This is real sample output — no recording and no API key needed. Everything you
        see (edit, copy, download, translate to Hindi) works offline.{" "}
        <Link href="/login" className="font-medium underline">
          Create a hospital account
        </Link>{" "}
        to use your own audio and all 6 languages.
      </div>

      <div>
        <h1 className="text-xl font-semibold tracking-tight">See MedVoice in action</h1>
        <p className="mt-1 text-sm text-slate-500">
          A doctor recorded a short note about high blood pressure. Here's what MedVoice produces from it.
        </p>
      </div>

      {!loaded ? (
        <button
          onClick={() => setLoaded(true)}
          className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          ▶ Load a sample doctor's voice note
        </button>
      ) : (
        <>
          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-slate-800">Transcript (from the voice note)</h2>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-700">
              {DEMO_TRANSCRIPT}
            </div>
          </section>

          {note && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              {note}
            </div>
          )}

          <ContentDashboard
            contents={contents}
            language={language}
            onLanguageChange={onLanguageChange}
            translating={false}
          />
        </>
      )}
    </div>
  );
}
