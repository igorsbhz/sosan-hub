import { NextResponse } from "next/server";
import { getGroupSettings, saveGroupSettings } from "@/lib/group-settings-store";

export async function PUT(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { logoUrl?: string | null };

  await saveGroupSettings({
    logoUrl: body.logoUrl ?? null,
    updatedAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true });
}
