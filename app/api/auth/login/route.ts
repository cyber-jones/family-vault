import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {
  createSessionCookie,
  getFamilyMembers,
  getFamilyMemberPasswordHashes,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const person = typeof body?.person === "string" ? body.person : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!person || !password) {
    return NextResponse.json(
      { error: "Family member and password are required" },
      { status: 400 },
    );
  }

  if (!getFamilyMembers().includes(person)) {
    return NextResponse.json({ error: "Incorrect family member or password" }, { status: 401 });
  }

  let hash: string;
  try {
    hash = getFamilyMemberPasswordHashes()[person];
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Password configuration is invalid" },
      { status: 500 },
    );
  }

  if (!hash) {
    return NextResponse.json(
      { error: `No password hash configured for "${person}"` },
      { status: 500 },
    );
  }

  const valid = await bcrypt.compare(password, hash);
  if (!valid) {
    return NextResponse.json({ error: "Incorrect family member or password" }, { status: 401 });
  }

  await createSessionCookie(person);
  return NextResponse.json({ ok: true });
}
