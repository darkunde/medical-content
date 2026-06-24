"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

// Top navigation. `user` is the public (secret-stripped) user or null.
// `hospitalName` is shown next to the brand when signed in.
export default function TopBar({ user, hospitalName }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const navLink = (href, label) => {
    const active = pathname === href;
    return (
      <Link
        href={href}
        className={`rounded-md px-2.5 py-1.5 text-sm font-medium transition ${
          active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <Link href={user ? "/" : "/login"} className="flex items-center gap-2">
          <span className="text-xl">🩺</span>
          <span className="text-lg font-semibold tracking-tight">MedVoice</span>
        </Link>
        {hospitalName && (
          <span className="hidden truncate text-xs text-slate-400 sm:inline">· {hospitalName}</span>
        )}

        <div className="ml-auto flex items-center gap-1">
          {user ? (
            <>
              {navLink("/", "Studio")}
              {navLink("/metrics", "Metrics")}
              {user.role === "admin" && navLink("/team", "Team")}
              <div className="ml-2 flex items-center gap-2 border-l border-slate-200 pl-3">
                <span className="hidden text-xs text-slate-500 sm:inline">{user.name}</span>
                <button
                  onClick={logout}
                  className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Log out
                </button>
              </div>
            </>
          ) : (
            <>
              {pathname?.startsWith("/demo") && (
                <span className="mr-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                  Demo mode
                </span>
              )}
              <Link
                href="/login"
                className="rounded-md bg-brand-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-600"
              >
                Sign in
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
