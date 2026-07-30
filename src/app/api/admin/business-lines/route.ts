import { NextResponse } from "next/server";
import { saveBusinessLines } from "@/lib/business-lines-store";
import { BusinessLine, BusinessLineBackgroundMode } from "@/types/admin";

export async function PUT(request: Request) {
  const body = (await request.json()) as BusinessLine[];

  if (!Array.isArray(body) || body.length === 0) {
    return NextResponse.json({ error: "Lista de linhas de negócio inválida." }, { status: 400 });
  }

  const invalid = body.some(
    (line) => !line.name?.trim() || !/^https?:\/\/.+/.test(line.url?.trim() ?? "")
  );
  if (invalid) {
    return NextResponse.json(
      { error: "Toda linha de negócio precisa de nome e uma URL válida (http:// ou https://)." },
      { status: 400 }
    );
  }

  const normalized = body.map((line, index) => ({
    ...line,
    // Image mode with no uploaded logo has nothing to expand — fall back to color.
    backgroundMode: (line.backgroundMode === "image" && line.logoUrl
      ? "image"
      : "color") as BusinessLineBackgroundMode,
    order: index,
  }));
  await saveBusinessLines(normalized);
  return NextResponse.json({ ok: true });
}
