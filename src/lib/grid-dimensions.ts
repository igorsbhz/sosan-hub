import { GridLayout } from "@/types/admin";

// Turns a tile count + chosen layout into a CSS grid shape. Shared by the
// hub page (actual render) and the admin layout picker (live preview).
export function gridDimensions(count: number, layout: GridLayout) {
  const safeCount = Math.max(1, count);

  if (layout === "row") {
    return { columns: safeCount, rows: 1 };
  }
  if (layout === "column") {
    return { columns: 1, rows: safeCount };
  }
  if (layout === "grid") {
    const columns = Math.ceil(Math.sqrt(safeCount));
    const rows = Math.ceil(safeCount / columns);
    return { columns, rows };
  }

  // auto — single row up to 4 tiles, square-ish mosaic beyond that.
  const columns = safeCount <= 4 ? safeCount : Math.ceil(Math.sqrt(safeCount));
  const rows = Math.ceil(safeCount / columns);
  return { columns, rows };
}
