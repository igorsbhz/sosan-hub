import { readJSON, writeJSON } from "@/lib/store";
import { getAdminPassword } from "@/lib/admin-auth";
import { hashPassword } from "@/lib/admin-password";
import { AdminAccount } from "@/types/admin";

const FILE = "admin-account.json";
const DEFAULT_ADMIN_EMAIL = "marketplace@sosan.com.br";

// Empty sentinel — readJSON needs a synchronous seed value, but the real
// seed (a password hash) requires an async Web Crypto call, so the actual
// seeding happens below, the first time this file doesn't exist yet.
const EMPTY: AdminAccount = { email: "", passwordHash: "", updatedAt: "" };

export async function getAdminAccount(): Promise<AdminAccount> {
  const existing = await readJSON<AdminAccount>(FILE, EMPTY);
  if (existing.passwordHash) return existing;

  const seeded: AdminAccount = {
    email: DEFAULT_ADMIN_EMAIL,
    passwordHash: await hashPassword(getAdminPassword()),
    updatedAt: new Date().toISOString(),
  };
  await writeJSON(FILE, seeded);
  return seeded;
}

export async function saveAdminAccount(account: AdminAccount) {
  await writeJSON(FILE, account);
}
