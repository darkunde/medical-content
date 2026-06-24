import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { computeMetrics } from "@/lib/metrics";

export const runtime = "nodejs";

export async function GET() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  const metrics = await computeMetrics(me.hospitalId);
  return NextResponse.json(metrics);
}
