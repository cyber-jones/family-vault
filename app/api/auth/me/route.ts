import { NextResponse } from "next/server";
import { getAuthenticatedPerson, getFamilyMembers } from "@/lib/auth";
import { MeResponse } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const person = await getAuthenticatedPerson();
  const body: MeResponse = {
    authenticated: person !== null,
    familyMembers: getFamilyMembers(),
    person,
  };
  return NextResponse.json(body);
}
