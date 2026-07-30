import { NextResponse } from "next/server";
import { saveLayoutSettings } from "@/lib/layout-settings-store";
import { GridLayout } from "@/types/admin";

const VALID_LAYOUTS: GridLayout[] = ["auto", "row", "column", "grid"];

export async function PUT(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { gridLayout?: GridLayout };

  if (!body.gridLayout || !VALID_LAYOUTS.includes(body.gridLayout)) {
    return NextResponse.json({ error: "Layout inválido." }, { status: 400 });
  }

  await saveLayoutSettings({
    gridLayout: body.gridLayout,
    updatedAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true });
}
