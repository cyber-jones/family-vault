import { NextResponse } from "next/server";
import { isAuthenticated, getFamilyMembers } from "@/lib/auth";
import { MeResponse } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const authenticated = await isAuthenticated();
  const body: MeResponse = {
    authenticated,
    familyMembers: authenticated ? getFamilyMembers() : [],
  };
  return NextResponse.json(body);
}
