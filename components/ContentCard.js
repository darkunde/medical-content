"use client";

import { useEffect, useRef, useState } from "react";

// One generated content piece: editable body + copy/download actions.
// The doctor can tweak the text before publishing (Week 4 requirement).
export default function ContentCard({ piece }) {
  const [text, setText] = useState(piece.body);
  const [copied, setCopied] = useState(false);
  const taRef = useRef(null);

  // When the piece changes (e.g. after translation), reset the editable text.
  useEffect(() => {
    setText(piece.body);
  }, [piece.body]);

  // Auto-grow the textarea to fit its content.
  useEffect(() => {
    const el = taRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    }
  }, [text]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked on insecure origins — fall back to select.
      taRef.current?.select();
    }
  }

  function download() {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${piece.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <span>{piece.icon}</span>
          <h3 className="text-sm font-semibold">{piece.label}</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={copy}
            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            {copied ? "Copied ✓" : "Copy"}
          </button>
          <button
            onClick={download}
            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Download
          </button>
        </div>
      </div>
      <textarea
        ref={taRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full resize-none rounded-b-xl px-4 py-3 text-sm leading-relaxed text-slate-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-100"
        spellCheck={false}
      />
    </div>
  );
}
