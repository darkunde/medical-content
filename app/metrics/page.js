"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const fmt = (n) => new Intl.NumberFormat("en-IN").format(n || 0);

export default function MetricsPage() {
  const router = useRouter();
  const [m, setM] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/metrics")
      .then(async (res) => {
        if (res.status === 401) return router.push("/login");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load metrics.");
        setM(data);
      })
      .catch((e) => setError(e.message));
  }, [router]);

  if (error) {
    return <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>;
  }
  if (!m) {
    return <p className="text-sm text-slate-500">Loading metrics…</p>;
  }

  const h = m.headline;
  const maxType = Math.max(1, ...m.volumeByType.map((x) => x.count));
  const maxLang = Math.max(1, ...m.volumeByLanguage.map((x) => x.count));
  const maxDay = Math.max(1, ...m.dailyActivity.map((x) => x.sessions));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Hospital metrics</h1>
        <p className="mt-1 text-sm text-slate-500">
          {m.hospital?.name} · the numbers health-tech acquirers track. (This view is scoped to your hospital.)
        </p>
      </div>

      {/* Headline stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Stat label="Content sessions" value={fmt(h.totalSessions)} />
        <Stat label="Content pieces" value={fmt(h.totalPieces)} />
        <Stat label="Active doctors (month)" value={fmt(h.activeDoctorsThisMonth)} sub={`of ${fmt(h.totalDoctors)} total`} />
        <Stat label="Est. patient reach" value={fmt(h.estimatedPatientReach)} sub="WhatsApp pieces × group size" />
        <Stat label="Doctors on platform" value={fmt(h.totalDoctors)} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* By type */}
        <Card title="Content volume by type">
          <div className="space-y-2">
            {m.volumeByType.map((t) => (
              <BarRow key={t.id} label={`${t.icon} ${t.label}`} value={t.count} max={maxType} />
            ))}
          </div>
        </Card>

        {/* By language */}
        <Card title="Content volume by language">
          <div className="space-y-2">
            {m.volumeByLanguage.map((l) => (
              <BarRow key={l.code} label={`${l.native} (${l.label})`} value={l.count} max={maxLang} />
            ))}
          </div>
        </Card>

        {/* By specialty */}
        <Card title="Content volume by specialty">
          {m.volumeBySpecialty.length === 0 ? (
            <Empty />
          ) : (
            <ul className="divide-y divide-slate-100">
              {m.volumeBySpecialty.map((s) => (
                <li key={s.specialty} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-slate-700">{s.specialty}</span>
                  <span className="font-medium text-slate-900">{fmt(s.count)} pieces</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Daily activity */}
        <Card title="Sessions · last 14 days">
          <div className="flex h-32 items-end gap-1">
            {m.dailyActivity.map((d) => (
              <div key={d.date} className="flex flex-1 flex-col items-center gap-1" title={`${d.date}: ${d.sessions}`}>
                <div
                  className="w-full rounded-t bg-brand-500/80"
                  style={{ height: `${(d.sessions / maxDay) * 100}%`, minHeight: d.sessions ? 4 : 0 }}
                />
                <span className="text-[9px] text-slate-400">{d.date.slice(8)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {(h.totalSessions === 0) && (
        <p className="text-center text-sm text-slate-400">
          No content generated yet — head to the Studio and create your first session to populate these charts.
        </p>
      )}
    </div>
  );
}

function Stat({ label, value, sub }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-2xl font-semibold text-slate-900">{value}</div>
      <div className="mt-1 text-xs font-medium text-slate-600">{label}</div>
      {sub && <div className="text-[11px] text-slate-400">{sub}</div>}
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-800">{title}</h3>
      {children}
    </div>
  );
}

function BarRow({ label, value, max }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-40 shrink-0 truncate text-slate-600">{label}</span>
      <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-brand-500" style={{ width: `${(value / max) * 100}%` }} />
      </div>
      <span className="w-8 shrink-0 text-right font-medium text-slate-700">{value}</span>
    </div>
  );
}

function Empty() {
  return <p className="text-sm text-slate-400">No data yet.</p>;
}
