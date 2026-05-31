import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";

// Where uploaded files are stored on disk. Defaults to an "uploads" folder
// next to the app. Keep this OUTSIDE the build output so files survive
// re-deploys (set UPLOAD_DIR to a persistent path on the server).
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");

// Must match next.config.ts basePath so stored URLs resolve correctly.
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());

  await mkdir(UPLOAD_DIR, { recursive: true });

  // Generate a collision-free, traversal-safe filename, keeping the extension.
  const ext = path.extname(file.name).replace(/[^a-zA-Z0-9.]/g, "");
  const name = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;

  await writeFile(path.join(UPLOAD_DIR, name), bytes);

  // Served back through /api/files/[name] (see that route).
  return NextResponse.json({ url: `${BASE_PATH}/api/files/${name}` });
}
