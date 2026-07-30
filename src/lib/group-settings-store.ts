import { readJSON, writeJSON } from "@/lib/store";
import { GroupSettings } from "@/types/admin";

const FILE = "group-settings.json";

export const DEFAULT_GROUP_SETTINGS: GroupSettings = {
  logoUrl: null,
  updatedAt: new Date(0).toISOString(),
};

export async function getGroupSettings(): Promise<GroupSettings> {
  return readJSON(FILE, DEFAULT_GROUP_SETTINGS);
}

export async function saveGroupSettings(settings: GroupSettings) {
  await writeJSON(FILE, settings);
}
