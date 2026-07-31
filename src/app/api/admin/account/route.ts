import { NextResponse } from "next/server";
import { getAdminAccount, saveAdminAccount } from "@/lib/admin-account-store";
import { hashPassword, verifyPassword } from "@/lib/admin-password";

const MIN_PASSWORD_LENGTH = 8;

export async function PUT(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    currentPassword?: string;
    newPassword?: string;
  };

  if (!body.currentPassword || !body.newPassword) {
    return NextResponse.json({ error: "Preencha a senha atual e a nova senha." }, { status: 400 });
  }
  if (body.newPassword.length < MIN_PASSWORD_LENGTH) {
    return NextResponse.json(
      { error: `A nova senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.` },
      { status: 400 }
    );
  }

  const account = await getAdminAccount();
  const currentValid = await verifyPassword(body.currentPassword, account.passwordHash);
  if (!currentValid) {
    return NextResponse.json({ error: "Senha atual incorreta." }, { status: 401 });
  }

  await saveAdminAccount({
    ...account,
    passwordHash: await hashPassword(body.newPassword),
    updatedAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true });
}
