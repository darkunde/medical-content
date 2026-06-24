"use client";

import { useEffect, useRef, useState } from "react";

// Formats seconds as M:SS for the live timer.
function fmt(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// Recorder handles BOTH browser recording (MediaRecorder API) and file upload.
// It does no network work itself — it just hands a finished audio Blob to the
// parent via onAudio(blob, filename). `disabled` locks it while transcribing.
export default function Recorder({ onAudio, disabled }) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const streamRef = useRef(null);

  // Clean up the mic stream / timer if the component unmounts mid-recording.
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  async function startRecording() {
    setError("");
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("Recording isn't supported in this browser. Try Chrome or Safari, or upload a file instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      // Let the browser pick a supported mime type (Safari differs from Chrome).
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "";
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const type = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        const ext = type.includes("mp4") ? "mp4" : "webm";
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (blob.size > 0) onAudio(blob, `recording.${ext}`);
      };

      recorder.start();
      setRecording(true);
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch (err) {
      console.error(err);
      setError("Microphone access was blocked. Allow mic permission, or upload an audio file instead.");
    }
  }

  function stopRecording() {
    if (timerRef.current) clearInterval(timerRef.current);
    setRecording(false);
    mediaRecorderRef.current?.stop();
  }

  function handleFile(e) {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("audio/") && !file.name.match(/\.(mp3|wav|m4a|webm|mp4|ogg|flac)$/i)) {
      setError("Please choose an audio file (mp3, wav, m4a, webm, ogg...).");
      return;
    }
    onAudio(file, file.name);
    e.target.value = ""; // allow re-selecting the same file
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-col items-center gap-4">
        {!recording ? (
          <button
            onClick={startRecording}
            disabled={disabled}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-500 text-white shadow-sm transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Start recording"
          >
            <span className="text-3xl">🎙️</span>
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-red-500 text-white shadow-sm transition hover:bg-red-600"
            aria-label="Stop recording"
          >
            <span className="h-6 w-6 rounded-sm bg-white" />
          </button>
        )}

        <div className="text-center">
          {recording ? (
            <div className="flex items-center gap-2 text-sm font-medium text-red-600">
              <span className="rec-dot inline-block h-2.5 w-2.5 rounded-full bg-red-500" />
              Recording… {fmt(seconds)}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              Click the mic to record, then click again to stop.
            </p>
          )}
        </div>

        <div className="flex w-full items-center gap-3 text-xs text-slate-400">
          <div className="h-px flex-1 bg-slate-200" />
          or
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <label className={`cursor-pointer text-sm font-medium text-brand-600 hover:text-brand-700 ${disabled ? "pointer-events-none opacity-50" : ""}`}>
          Upload an audio file
          <input type="file" accept="audio/*" className="hidden" onChange={handleFile} disabled={disabled} />
        </label>

        {error && <p className="text-center text-sm text-red-600">{error}</p>}
      </div>
    </div>
  );
}
