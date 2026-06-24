import "./globals.css";
import TopBar from "@/components/TopBar";
import { getCurrentUser, publicUser } from "@/lib/auth";
import { getHospital } from "@/lib/db";

export const metadata = {
  title: "MedVoice — Doctor voice notes → multilingual patient content",
  description:
    "Record or upload a doctor's voice note and instantly generate 5 patient-content types in 6 Indian languages.",
};

// Async server component: reads the session cookie so the nav bar knows who's
// signed in. Returns null gracefully on public pages (login/demo).
export default async function RootLayout({ children }) {
  const user = await getCurrentUser();
  const hospital = user ? await getHospital(user.hospitalId) : null;

  return (
    <html lang="en">
      <body>
        <div className="min-h-screen">
          <TopBar user={publicUser(user)} hospitalName={hospital?.name} />
          <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
          <footer className="mx-auto max-w-5xl px-4 py-10 text-center text-xs text-slate-400">
            MedVoice · Whisper + GPT-4o · Content is AI-generated — a doctor should review before publishing.
          </footer>
        </div>
      </body>
    </html>
  );
}
