export type BusinessLineBackgroundMode = "color" | "image";

export interface BusinessLine {
  id: string;
  name: string;
  url: string;
  color: string;
  backgroundMode: BusinessLineBackgroundMode;
  logoUrl: string | null;
  order: number;
}

export interface GroupSettings {
  logoUrl: string | null;
  updatedAt: string;
}

// "auto" balances rows/columns by count; "row" and "column" force a single
// line (side-by-side or stacked); "grid" always tiles into a square-ish
// mosaic regardless of count.
export type GridLayout = "auto" | "row" | "column" | "grid";

export interface LayoutSettings {
  gridLayout: GridLayout;
  updatedAt: string;
}
