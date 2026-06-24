"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Recorder from "@/components/Recorder";
import ContentDashboard from "@/components/ContentDashboard";

export default function StudioPage() {
  const router = useRouter();

  const [transcript, setTranscript] = useState("");
  const [englishContents, setEnglishContents] = useState(null); // source content
  const [displayContents, setDisplayContents] = useState(null); // shown (maybe translated)
  const [language, setLanguage] = useState("en");

  const [transcribing, setTranscribing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState("");

  const [sessions, setSessions] = useState([]);

  // Load this hospital's saved sessions. A 401 means the cookie is gone/invalid
  // (middleware normally prevents this) — bounce to login.
  async function refreshSessions() {
    const res = await fetch("/api/sessions");
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const data = await res.json();
    setSessions(data.sessions || []);
  }

  useEffect(() => {
    refreshSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const busy = transcribing || generating || translating;
  const resetError = () => setError("");

  // 1) Audio -> transcript
  async function handleAudio(blob, filename) {
    resetError();
    setEnglishContents(null);
    setDisplayContents(null);
    setLanguage("en");
    setTranscribing(true);
    setTranscript("");
    try {
      const fd = new FormData();
      fd.append("audio", blob, filename);
      const res = await fetch("/api/transcribe", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Transcription failed.");
      setTranscript(data.text || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setTranscribing(false);
    }
  }

  // 2) Transcript -> 5 content types (persisted server-side)
  async function handleGenerate() {
    resetError();
    setGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Content generation failed.");
      setEnglishContents(data.contents);
      setDisplayContents(data.contents);
      setLanguage("en");
      refreshSessions();
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  // 3) Language change -> translate from the English source
  async function handleLanguageChange(code) {
    if (code === language || !englishContents) return;
    resetError();
    setLanguage(code);
    if (code === "en") {
      setDisplayContents(englishContents);
      return;
    }
    setTranslating(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: englishContents, language: code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Translation failed.");
      setDisplayContents(data.contents);
    } catch (err) {
      setError(err.message);
      setLanguage("en");
      setDisplayContents(englishContents);
    } finally {
      setTranslating(false);
    }
  }

  function loadPastSession(s) {
    resetError();
    setTranscript(s.transcript);
    setEnglishContents(s.contents);
    setDisplayContents(s.contents);
    setLanguage("en");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removeSession(id, e) {
    e.stopPropagation();
    await fetch(`/api/sessions?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    refreshSessions();
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_260px]">
      {/* Main column */}
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Turn a voice note into patient content
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Record or upload audio → get a transcript → generate 5 content types → translate into 6 languages.
          </p>
        </div>

        <Recorder onAudio={handleAudio} disabled={busy} />

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {transcribing && (
          <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
            Transcribing your audio with Whisper…
          </div>
        )}

        {transcript && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-800">Transcript</h2>
              <span className="text-xs text-slate-400">
                {transcript.trim().split(/\s+/).length} words · editable
              </span>
            </div>
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={6}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
            <button
              onClick={handleGenerate}
              disabled={busy || !transcript.trim()}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {generating ? "Generating 5 content types…" : displayContents ? "Re-generate content" : "Generate content"}
            </button>
          </section>
        )}

        {displayContents && (
          <ContentDashboard
            contents={displayContents}
            language={language}
            onLanguageChange={handleLanguageChange}
            translating={translating}
          />
        )}
      </div>

      {/* Sidebar: past sessions */}
      <aside className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-800">Past sessions</h2>
        {sessions.length === 0 ? (
          <p className="text-xs text-slate-400">
            Sessions generated by anyone at your hospital appear here.
          </p>
        ) : (
          <ul className="space-y-2">
            {sessions.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => loadPastSession(s)}
                  className="group flex w-full items-start justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left transition hover:border-brand-300"
                >
                  <span>
                    <span className="block text-xs font-medium text-slate-700">{s.title}</span>
                    <span className="block text-[11px] text-slate-400">
                      {new Date(s.createdAt).toLocaleString()}
                    </span>
                  </span>
                  <span
                    onClick={(e) => removeSession(s.id, e)}
                    className="invisible text-xs text-slate-300 hover:text-red-500 group-hover:visible"
                    title="Delete"
                    role="button"
                  >
                    ✕
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}
