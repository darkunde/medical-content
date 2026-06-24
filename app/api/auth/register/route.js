import { NextResponse } from "next/server";
import { createHospital, createUser, findUserByEmail } from "@/lib/db";
import { hashPassword, createToken, cookieOptions, COOKIE_NAME, publicUser } from "@/lib/auth";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Registering creates a NEW hospital with the registrant as its admin doctor.
// Additional doctors are added later from the Team page (admin only).
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const hospitalName = (body?.hospitalName || "").trim();
  const name = (body?.name || "").trim();
  const email = (body?.email || "").trim();
  const password = body?.password || "";
  const specialty = (body?.specialty || "").trim() || "General";

  if (!hospitalName || !name || !email || !password) {
    return NextResponse.json(
      { error: "hospitalName, name, email and password are all required." },
      { status: 400 }
    );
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

  const hospital = await createHospital({ name: hospitalName });
  const { salt, hash } = hashPassword(password);
  const user = await createUser({
    hospitalId: hospital.id,
    name,
    email,
    specialty,
    role: "admin",
    salt,
    hash,
  });

  const res = NextResponse.json({ user: publicUser(user), hospital });
  res.cookies.set(COOKIE_NAME, createToken(user), cookieOptions());
  return res;
}
