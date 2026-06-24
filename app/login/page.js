"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({
    hospitalName: "",
    name: "",
    email: "",
    specialty: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // If already signed in, skip straight to the studio.
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) router.replace("/");
      })
      .catch(() => {});
  }, [router]);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email: form.email, password: form.password }
          : form;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const isRegister = mode === "register";

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold tracking-tight">
          {isRegister ? "Create your hospital account" : "Sign in to MedVoice"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isRegister
            ? "You'll be the admin for your hospital. Add other doctors later from the Team page."
            : "Welcome back. Enter your credentials to continue."}
        </p>

        <form onSubmit={submit} className="mt-5 space-y-3">
          {isRegister && (
            <Field label="Hospital name">
              <input
                className="input"
                value={form.hospitalName}
                onChange={(e) => set("hospitalName", e.target.value)}
                placeholder="Apollo Clinic, Pune"
                required
              />
            </Field>
          )}
          {isRegister && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Your name">
                <input
                  className="input"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Dr. Asha Rao"
                  required
                />
              </Field>
              <Field label="Specialty">
                <input
                  className="input"
                  value={form.specialty}
                  onChange={(e) => set("specialty", e.target.value)}
                  placeholder="Cardiology"
                />
              </Field>
            </div>
          )}
          <Field label="Email">
            <input
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="you@hospital.in"
              required
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              className="input"
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
              placeholder={isRegister ? "At least 6 characters" : "••••••••"}
              required
            />
          </Field>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
          >
            {loading ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-slate-500">
          {isRegister ? "Already have an account? " : "New hospital? "}
          <button
            onClick={() => {
              setError("");
              setMode(isRegister ? "login" : "register");
            }}
            className="font-medium text-brand-600 hover:text-brand-700"
          >
            {isRegister ? "Sign in" : "Create an account"}
          </button>
        </div>
      </div>

      <p className="mt-4 text-center text-sm text-slate-400">
        Just want to look around?{" "}
        <Link href="/demo" className="font-medium text-brand-600 hover:text-brand-700">
          Try the demo (no key needed)
        </Link>
      </p>

      <style jsx>{`
        .input {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid rgb(203 213 225);
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
        }
        .input:focus {
          border-color: rgb(37 99 235);
          box-shadow: 0 0 0 3px rgb(219 234 254);
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-600">{label}</span>
      {children}
    </label>
  );
}
