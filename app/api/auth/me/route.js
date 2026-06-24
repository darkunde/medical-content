import { NextResponse } from "next/server";
import { getCurrentUser, publicUser } from "@/lib/auth";
import { getHospital } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  const hospital = await getHospital(user.hospitalId);
  return NextResponse.json({ user: publicUser(user), hospital });
}
