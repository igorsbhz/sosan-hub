// Password hashing for the admin account (see admin-account-store.ts).
// PBKDF2-SHA256 via Web Crypto only (no node:crypto), same constraint as
// admin-auth.ts: safe to import from proxy.ts regardless of runtime.
import { timingSafeEqual } from "@/lib/admin-auth";

const PBKDF2_ITERATIONS = 210_000; // OWASP-recommended minimum for PBKDF2-SHA256 (2023)
const KEY_LENGTH_BITS = 256;

const encoder = new TextEncoder();

function toHex(bytes: ArrayBuffer | Uint8Array) {
  return Array.from(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(hex: string) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return bytes;
}

async function deriveHash(password: string, salt: Uint8Array, iterations: number) {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: salt as BufferSource, iterations, hash: "SHA-256" },
    keyMaterial,
    KEY_LENGTH_BITS
  );
  return toHex(bits);
}

// Stored as "iterations:saltHex:hashHex" so the iteration count can be
// bumped later without invalidating passwords hashed under the old count.
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await deriveHash(password, salt, PBKDF2_ITERATIONS);
  return `${PBKDF2_ITERATIONS}:${toHex(salt)}:${hash}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [iterationsStr, saltHex, hashHex] = stored.split(":");
  const iterations = Number(iterationsStr);
  if (!iterations || !saltHex || !hashHex) return false;

  const candidate = await deriveHash(password, fromHex(saltHex), iterations);
  return timingSafeEqual(candidate, hashHex);
}
