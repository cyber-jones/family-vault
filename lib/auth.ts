import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const COOKIE_NAME = "family_vault_token";
const SESSION_LENGTH = "7d";

function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set in environment variables");
  return new TextEncoder().encode(secret);
}

export async function createSessionCookie(person: string) {
  const token = await new SignJWT({ ok: true })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(person)
    .setIssuedAt()
    .setExpirationTime(SESSION_LENGTH)
    .sign(getSecretKey());

  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearSessionCookie() {
  cookies().delete(COOKIE_NAME);
}

export async function getAuthenticatedPerson(): Promise<string | null> {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    const person = payload.sub;
    return typeof person === "string" && getFamilyMembers().includes(person)
      ? person
      : null;
  } catch {
    return null;
  }
}

export function getFamilyMembers(): string[] {
  return (process.env.FAMILY_MEMBERS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function getFamilyMemberPasswordHashes(): Record<string, string> {
  const raw = process.env.FAMILY_MEMBER_PASSWORD_HASHES;
  if (!raw) {
    throw new Error("FAMILY_MEMBER_PASSWORD_HASHES is not set in environment variables");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.replace(/\\\$/g, "$"));
  } catch {
    throw new Error("FAMILY_MEMBER_PASSWORD_HASHES must be a valid JSON object");
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("FAMILY_MEMBER_PASSWORD_HASHES must be a JSON object");
  }

  const configured = parsed as Record<string, unknown>;
  const members = getFamilyMembers();
  const hashes: Record<string, string> = {};

  for (const member of members) {
    const hash = configured[member];
    if (typeof hash !== "string" || !hash) {
      throw new Error(`Missing password hash for family member "${member}"`);
    }
    hashes[member] = hash;
  }

  if (Object.keys(configured).some((member) => !members.includes(member))) {
    throw new Error("FAMILY_MEMBER_PASSWORD_HASHES contains a name not listed in FAMILY_MEMBERS");
  }

  return hashes;
}
