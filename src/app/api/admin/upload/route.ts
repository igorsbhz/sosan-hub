import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";

const MAX_BYTES = 4 * 1024 * 1024; // 4MB
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

const EXT_BY_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
  "image/gif": "gif",
};

// Generic image upload used by both the group logo and each business
// line's logo. Files are content-addressed by a random name, so re-uploads
// never collide and old files are simply orphaned (fine at this scale).
//
// In production (Vercel), disk is ephemeral and reset on every deploy, so
// uploads go to Vercel Blob whenever BLOB_READ_WRITE_TOKEN is configured.
// Locally (no token), they're written straight to public/uploads.
export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Arquivo ausente." }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Envie um arquivo de imagem." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Imagem muito grande (máx. 4MB)." }, { status: 400 });
  }

  const ext = EXT_BY_MIME[file.type] ?? "png";
  const filename = `${randomUUID()}.${ext}`;

  if (useBlob) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const blob = await put(`uploads/${filename}`, buffer, {
      access: "public",
      addRandomSuffix: false,
      contentType: file.type,
    });
    return NextResponse.json({ url: blob.url });
  }

  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(UPLOAD_DIR, filename), buffer);

  return NextResponse.json({ url: `/uploads/${filename}` });
}
