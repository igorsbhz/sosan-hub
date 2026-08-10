// Server-only JSON store with two backends:
//  - local disk (data/*.json) — used whenever BLOB_READ_WRITE_TOKEN isn't
//    set, which is the case in local dev.
//  - Vercel Blob — used in production once a Blob store is connected to the
//    Vercel project (it injects BLOB_READ_WRITE_TOKEN automatically). Disk
//    on Vercel's serverless runtime is ephemeral and reset on every deploy,
//    so this is required there.
// Every caller goes through business-lines-store.ts, group-settings-store.ts
// and layout-settings-store.ts, so this is the only file that needs to know
// which backend is active.
import fs from "node:fs";
import path from "node:path";
import { put, list } from "@vercel/blob";

const DATA_DIR = path.join(process.cwd(), "data");
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

function filePath(name: string) {
  return path.join(DATA_DIR, name);
}

function blobPathname(name: string) {
  return `store/${name}`;
}

export async function readJSON<T>(name: string, seed: T): Promise<T> {
  if (useBlob) {
    const pathname = blobPathname(name);

    let match;
    try {
      const { blobs } = await list({ prefix: pathname, limit: 1 });
      match = blobs.find((b) => b.pathname === pathname);
    } catch (err) {
      // Don't let a Blob outage take the whole page down — degrade to the
      // seed and let whoever reads the logs figure out why (e.g. a
      // suspended store returns 403 "Your store is blocked" for reads).
      console.error(`[store] list() failed for ${pathname}:`, err);
      return seed;
    }

    if (!match) {
      await writeJSON(name, seed);
      return seed;
    }

    try {
      const res = await fetch(match.url, { cache: "no-store" });
      if (!res.ok) {
        console.error(`[store] fetch failed for ${pathname}: HTTP ${res.status} ${res.statusText}`);
        return seed;
      }
      return (await res.json()) as T;
    } catch (err) {
      console.error(`[store] fetch threw for ${pathname}:`, err);
      return seed;
    }
  }

  const file = filePath(name);
  if (!fs.existsSync(file)) {
    await writeJSON(name, seed);
    return seed;
  }
  const raw = fs.readFileSync(file, "utf-8");
  try {
    return JSON.parse(raw) as T;
  } catch {
    return seed;
  }
}

export async function writeJSON<T>(name: string, data: T): Promise<void> {
  if (useBlob) {
    await put(blobPathname(name), JSON.stringify(data, null, 2), {
      access: "public",
      addRandomSuffix: false,
      contentType: "application/json",
    });
    return;
  }

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(filePath(name), JSON.stringify(data, null, 2) + "\n", "utf-8");
}
