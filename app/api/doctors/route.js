import { NextResponse } from "next/server";
import { getCurrentUser, hashPassword, publicUser } from "@/lib/auth";
import { listUsers, findUserByEmail, createUser } from "@/lib/db";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// List the doctors in the caller's hospital.
export async function GET() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  const doctors = (await listUsers(me.hospitalId)).map(publicUser);
  return NextResponse.json({ doctors });
}

// Add a doctor to the caller's hospital (admin only).
export async function POST(request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  if (me.role !== "admin") {
    return NextResponse.json({ error: "Only a hospital admin can add doctors." }, { status: 403 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = (body?.name || "").trim();
  const email = (body?.email || "").trim();
  const password = body?.password || "";
  const specialty = (body?.specialty || "").trim() || "General";

  if (!name || !email || !password) {
    return NextResponse.json({ error: "name, email and password are required." }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  }
  if (await findUserByEmail(email)) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const { salt, hash } = hashPassword(password);
  const user = await createUser({
    hospitalId: me.hospitalId,
    name,
    email,
    specialty,
    role: "doctor",
    salt,
    hash,
  });
  return NextResponse.json({ doctor: publicUser(user) });
}
