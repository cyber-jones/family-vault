import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedPerson } from "@/lib/auth";
import { uploadFile, HttpError } from "@/lib/drive";

export const runtime = "nodejs";

const MAX_SIZE = 25 * 1024 * 1024; // 25MB
const ALLOWED_PREFIXES = ["image/", "application/pdf"];

export async function POST(req: NextRequest) {
  const authenticatedPerson = await getAuthenticatedPerson();
  if (!authenticatedPerson) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const form = await req.formData();
  const person = form.get("person");
  const file = form.get("file");

  if (!person || typeof person !== "string") {
    return NextResponse.json({ error: "person is required" }, { status: 400 });
  }
  if (person !== authenticatedPerson) {
    return NextResponse.json({ error: "You can only access your own files" }, { status: 403 });
  }
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "file is required" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "File is larger than 25MB" }, { status: 400 });
  }
  if (!ALLOWED_PREFIXES.some((p) => file.type.startsWith(p))) {
    return NextResponse.json({ error: "Only images and PDF files are allowed" }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadFile(person, {
      name: file.name,
      type: file.type,
      buffer,
    });
    return NextResponse.json({ file: uploaded });
  } catch (err) {
    const e = err as HttpError;
    console.error("Error uploading file:", e);
    return NextResponse.json({ error: e.message }, { status: e.status || 500 });
  }
}
