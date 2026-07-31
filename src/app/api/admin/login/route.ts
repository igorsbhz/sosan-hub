import { NextResponse } from "next/server";
import { ADMIN_COOKIE, ADMIN_SESSION_MAX_AGE_SECONDS, createAdminSessionToken } from "@/lib/admin-auth";
import { getAdminAccount } from "@/lib/admin-account-store";
import { verifyPassword } from "@/lib/admin-password";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { password?: string };

  const account = await getAdminAccount();
  const valid = body.password ? await verifyPassword(body.password, account.passwordHash) : false;

  if (!valid) {
    return NextResponse.json({ error: "Senha incorreta." }, { status: 401 });
  }

  const token = await createAdminSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}
