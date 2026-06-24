"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function TeamPage() {
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", specialty: "", password: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    const meRes = await fetch("/api/auth/me");
    if (meRes.status === 401) return router.push("/login");
    const meData = await meRes.json();
    setMe(meData.user);

    const docRes = await fetch("/api/doctors");
    const docData = await docRes.json();
    setDoctors(docData.doctors || []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function addDoctor(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const res = await fetch("/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not add doctor.");
      setNotice(`Added ${data.doctor.name}. Share these credentials so they can log in: ${form.email} / ${form.password}`);
      setForm({ name: "", email: "", specialty: "", password: "" });
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const isAdmin = me?.role === "admin";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Team</h1>
        <p className="mt-1 text-sm text-slate-500">Doctors at your hospital who can use MedVoice.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        {/* List */}
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-800">
            Doctors ({doctors.length})
          </div>
          <ul className="divide-y divide-slate-100">
            {doctors.map((d) => (
              <li key={d.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <div className="text-sm font-medium text-slate-800">
                    {d.name}{" "}
                    {d.role === "admin" && (
                      <span className="ml-1 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-700">
                        admin
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400">
                    {d.email} · {d.specialty}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Add form (admin only) */}
        {isAdmin ? (
          <form onSubmit={addDoctor} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="text-sm font-semibold text-slate-800">Add a doctor</h3>
            <input className="input" placeholder="Name" value={form.name} onChange={(e) => set("name", e.target.value)} required />
            <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
            <input className="input" placeholder="Specialty (e.g. Pediatrics)" value={form.specialty} onChange={(e) => set("specialty", e.target.value)} />
            <input className="input" type="text" placeholder="Temp password (6+ chars)" value={form.password} onChange={(e) => set("password", e.target.value)} required />
            {error && <p className="text-sm text-red-600">{error}</p>}
            {notice && <p className="rounded-md bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{notice}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
            >
              {loading ? "Adding…" : "Add doctor"}
            </button>
          </form>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">
            Only a hospital admin can add doctors.
          </div>
        )}
      </div>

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
