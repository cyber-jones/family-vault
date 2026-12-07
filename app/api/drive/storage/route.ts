import { NextResponse } from "next/server";
import { getAuthenticatedPerson } from "@/lib/auth";
import { getStorageUsage, HttpError } from "@/lib/drive";

export const runtime = "nodejs";

export async function GET() {
  if (!(await getAuthenticatedPerson())) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const quota = await getStorageUsage();
    return NextResponse.json({ quota });
  } catch (err) {
    const e = err as HttpError;
    return NextResponse.json({ error: e.message }, { status: e.status || 500 });
  }
}
