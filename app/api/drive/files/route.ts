import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedPerson } from "@/lib/auth";
import { listFiles, HttpError } from "@/lib/drive";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const authenticatedPerson = await getAuthenticatedPerson();
  if (!authenticatedPerson) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const person = req.nextUrl.searchParams.get("person");
  if (!person)
    return NextResponse.json({ error: "person is required" }, { status: 400 });
  if (person !== authenticatedPerson) {
    return NextResponse.json({ error: "You can only access your own files" }, { status: 403 });
  }

  try {
    const files = await listFiles(person);
    return NextResponse.json({ files });
  } catch (err) {
    const e = err as HttpError;
    return NextResponse.json({ error: e.message }, { status: e.status || 500 });
  }
}
