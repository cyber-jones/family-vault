import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedPerson } from "@/lib/auth";
import { deleteFile, HttpError } from "@/lib/drive";

export const runtime = "nodejs";

export async function DELETE(req: NextRequest, { params }: { params: { fileId: string } }) {
  const authenticatedPerson = await getAuthenticatedPerson();
  if (!authenticatedPerson) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const person = req.nextUrl.searchParams.get("person");
  if (!person) return NextResponse.json({ error: "person is required" }, { status: 400 });
  if (person !== authenticatedPerson) {
    return NextResponse.json({ error: "You can only access your own files" }, { status: 403 });
  }

  try {
    await deleteFile(person, params.fileId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const e = err as HttpError;
    return NextResponse.json({ error: e.message }, { status: e.status || 500 });
  }
}
