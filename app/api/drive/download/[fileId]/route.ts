import { NextRequest, NextResponse } from "next/server";
import { Readable } from "node:stream";
import { isAuthenticated } from "@/lib/auth";
import { getFileStream, HttpError } from "@/lib/drive";

export const runtime = "nodejs";

export async function GET(req: NextRequest, { params }: { params: { fileId: string } }) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const person = req.nextUrl.searchParams.get("person");
  if (!person) return NextResponse.json({ error: "person is required" }, { status: 400 });

  try {
    const { stream, name, mimeType } = await getFileStream(person, params.fileId);
    const webStream = Readable.toWeb(stream as Readable) as ReadableStream;

    return new NextResponse(webStream, {
      headers: {
        "Content-Type": mimeType,
        "Content-Disposition": `attachment; filename="${encodeURIComponent(name)}"`,
      },
    });
  } catch (err) {
    const e = err as HttpError;
    return NextResponse.json({ error: e.message }, { status: e.status || 500 });
  }
}
