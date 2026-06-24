"use client";

import { LANGUAGES } from "@/lib/languages";

// Pill selector for the 6 supported languages. Calls onSelect(code).
export default function LanguageSelector({ value, onSelect, disabled }) {
  return (
    <div className="flex flex-wrap gap-2">
      {LANGUAGES.map((lang) => {
        const active = lang.code === value;
        return (
          <button
            key={lang.code}
            onClick={() => onSelect(lang.code)}
            disabled={disabled}
            className={`rounded-full border px-3 py-1.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
              active
                ? "border-brand-500 bg-brand-500 text-white"
                : "border-slate-300 bg-white text-slate-600 hover:border-brand-400 hover:text-brand-600"
            }`}
          >
            {lang.native}
            {lang.code !== "en" && <span className="ml-1 opacity-70">({lang.label})</span>}
          </button>
        );
      })}
    </div>
  );
}
