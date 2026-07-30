import { readJSON, writeJSON } from "@/lib/store";
import { LayoutSettings } from "@/types/admin";

const FILE = "layout-settings.json";

export const DEFAULT_LAYOUT_SETTINGS: LayoutSettings = {
  gridLayout: "auto",
  updatedAt: new Date(0).toISOString(),
};

export async function getLayoutSettings(): Promise<LayoutSettings> {
  return readJSON(FILE, DEFAULT_LAYOUT_SETTINGS);
}

export async function saveLayoutSettings(settings: LayoutSettings) {
  await writeJSON(FILE, settings);
}
