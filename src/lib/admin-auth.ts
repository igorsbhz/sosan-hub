// Minimal password-gate for /admin — Web Crypto only (no node:crypto) so
// this file is safe to import from proxy.ts regardless of runtime. This
// protects a small internal tool; if the team grows past a couple of
// operators, swap this for real per-user accounts.

export const ADMIN_COOKIE = "sosan_hub_admin_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12h

const encoder = new TextEncoder();
let warnedPassword = false;
let warnedSecret = false;

function getAdminPassword() {
  const value = process.env.ADMIN_PASSWORD;
  if (!value) {
    if (!warnedPassword) {
      console.warn(
        "[admin] ADMIN_PASSWORD não configurada — usando senha padrão de desenvolvimento. Defina ADMIN_PASSWORD antes de publicar o site."
      );
      warnedPassword = true;
    }
    return "sosan2026";
  }
  return value;
}

function getSessionSecret() {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value) {
    if (!warnedSecret) {
      console.warn(
        "[admin] ADMIN_SESSION_SECRET não configurada — usando segredo padrão de desenvolvimento. Defina ADMIN_SESSION_SECRET antes de publicar o site."
      );
      warnedSecret = true;
    }
    return "dev-insecure-secret-change-me";
  }
  return value;
}

function toHex(buffer: ArrayBuffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hmac(payload: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return toHex(signature);
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

export async function verifyAdminPassword(password: string) {
  const expected = getAdminPassword();
  // Pad both to the same length before comparing so this doesn't leak
  // password length via early-exit timing.
  const maxLen = Math.max(password.length, expected.length);
  return timingSafeEqual(password.padEnd(maxLen, "\0"), expected.padEnd(maxLen, "\0"));
}

export async function createAdminSessionToken() {
  const expires = Date.now() + SESSION_TTL_MS;
  const signature = await hmac(String(expires), getSessionSecret());
  return `${expires}.${signature}`;
}

export async function verifyAdminSessionToken(token: string | undefined | null) {
  if (!token) return false;
  const [expiresStr, signature] = token.split(".");
  if (!expiresStr || !signature) return false;

  const expires = Number(expiresStr);
  if (!Number.isFinite(expires) || Date.now() > expires) return false;

  const expected = await hmac(expiresStr, getSessionSecret());
  return timingSafeEqual(signature, expected);
}

export const ADMIN_SESSION_MAX_AGE_SECONDS = SESSION_TTL_MS / 1000;
