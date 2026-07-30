import { readJSON, writeJSON } from "@/lib/store";
import { BusinessLine } from "@/types/admin";

const FILE = "business-lines.json";

export const SEED_BUSINESS_LINES: BusinessLine[] = [
  {
    id: "auto",
    name: "Sosan Auto",
    url: "https://auto.sosan.com.br",
    color: "#0f1720",
    backgroundMode: "color",
    logoUrl: null,
    order: 0,
  },
  {
    id: "home",
    name: "Sosan Home",
    url: "https://home.sosan.com.br",
    color: "#ffc531",
    backgroundMode: "color",
    logoUrl: null,
    order: 1,
  },
];

export async function getBusinessLines(): Promise<BusinessLine[]> {
  const lines = await readJSON(FILE, SEED_BUSINESS_LINES);
  return lines.slice().sort((a, b) => a.order - b.order);
}

export async function saveBusinessLines(lines: BusinessLine[]) {
  await writeJSON(FILE, lines);
}
