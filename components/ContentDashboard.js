"use client";

import ContentCard from "./ContentCard";
import LanguageSelector from "./LanguageSelector";

// The results dashboard: language selector + the grid of generated pieces.
export default function ContentDashboard({
  contents,
  language,
  onLanguageChange,
  translating,
}) {
  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">Output language</h2>
          <p className="text-xs text-slate-500">
            Pick a language to translate all {contents.length} pieces.
            {translating && <span className="ml-1 text-brand-600">Translating…</span>}
          </p>
        </div>
        <LanguageSelector value={language} onSelect={onLanguageChange} disabled={translating} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {contents.map((piece) => (
          // key includes language so cards re-mount with fresh translated text
          <ContentCard key={`${piece.id}-${language}`} piece={piece} />
        ))}
      </div>
    </section>
  );
}
