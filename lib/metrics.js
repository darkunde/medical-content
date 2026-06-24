// ---------------------------------------------------------------------------
// Metrics aggregation — turns raw sessions/events into the numbers an acquirer
// in health-tech actually asks about: active users, patient reach, and content
// volume broken down by type, language, and specialty.
// ---------------------------------------------------------------------------
import { listContentSessions, listEvents, listUsers, getHospital } from "./db";
import { CONTENT_TYPES } from "./contentTypes";
import { LANGUAGES } from "./languages";

const dayKey = (iso) => iso.slice(0, 10); // YYYY-MM-DD
const monthKey = (iso) => iso.slice(0, 7); // YYYY-MM

export async function computeMetrics(hospitalId) {
  const [sessions, events, users, hospital] = await Promise.all([
    listContentSessions(hospitalId),
    listEvents(hospitalId),
    listUsers(hospitalId),
    getHospital(hospitalId),
  ]);

  const thisMonth = monthKey(new Date().toISOString());

  // --- headline counts ---
  const totalSessions = sessions.length;
  const totalPieces = sessions.reduce((n, s) => n + (s.contents?.length || 0), 0);
  const totalDoctors = users.length;
  const activeDoctorsThisMonth = new Set(
    events.filter((e) => monthKey(e.createdAt) === thisMonth).map((e) => e.doctorId)
  ).size;

  // --- content volume by type (from generated sessions) ---
  const byType = Object.fromEntries(CONTENT_TYPES.map((t) => [t.id, 0]));
  for (const s of sessions) {
    for (const piece of s.contents || []) {
      if (piece.id in byType) byType[piece.id] += 1;
    }
  }
  const volumeByType = CONTENT_TYPES.map((t) => ({
    id: t.id,
    label: t.label,
    icon: t.icon,
    count: byType[t.id],
  }));

  // --- content volume by language ---
  // English = every generated piece. Other languages = translate events.
  const langCounts = Object.fromEntries(LANGUAGES.map((l) => [l.code, 0]));
  langCounts.en = totalPieces;
  for (const e of events) {
    if (e.type === "translate" && e.meta?.language && e.meta.language in langCounts) {
      langCounts[e.meta.language] += e.meta.count || 0;
    }
  }
  const volumeByLanguage = LANGUAGES.map((l) => ({
    code: l.code,
    label: l.label,
    native: l.native,
    count: langCounts[l.code],
  }));

  // --- content volume by specialty (join sessions -> doctor.specialty) ---
  const specialtyOf = Object.fromEntries(users.map((u) => [u.id, u.specialty || "General"]));
  const bySpecialtyMap = {};
  for (const s of sessions) {
    const spec = specialtyOf[s.doctorId] || "General";
    bySpecialtyMap[spec] = (bySpecialtyMap[spec] || 0) + (s.contents?.length || 0);
  }
  const volumeBySpecialty = Object.entries(bySpecialtyMap)
    .map(([specialty, count]) => ({ specialty, count }))
    .sort((a, b) => b.count - a.count);

  // --- estimated patient reach ---
  // Honest estimate tied to the real distribution model: each WhatsApp
  // broadcast piece reaches roughly one patient group.
  const whatsappPieces = byType.whatsapp_broadcast || 0;
  const avgGroupSize = hospital?.avgGroupSize ?? 250;
  const estimatedPatientReach = whatsappPieces * avgGroupSize;

  // --- activity for the last 14 days ---
  const days = [];
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({
      date: key,
      sessions: sessions.filter((s) => dayKey(s.createdAt) === key).length,
    });
  }

  return {
    hospital: hospital ? { id: hospital.id, name: hospital.name, avgGroupSize } : null,
    headline: {
      totalSessions,
      totalPieces,
      totalDoctors,
      activeDoctorsThisMonth,
      estimatedPatientReach,
    },
    volumeByType,
    volumeByLanguage,
    volumeBySpecialty,
    dailyActivity: days,
  };
}
