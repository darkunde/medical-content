import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listContentSessions, deleteContentSession } from "@/lib/db";

export const runtime = "nodejs";

// History is now hospital-scoped and server-stored (replaces localStorage).
export async function GET() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  const sessions = await listContentSessions(me.hospitalId);
  return NextResponse.json({ sessions });
}

export async function DELETE(request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing ?id=" }, { status: 400 });
  const removed = await deleteContentSession(me.hospitalId, id);
  return NextResponse.json({ ok: removed });
}
