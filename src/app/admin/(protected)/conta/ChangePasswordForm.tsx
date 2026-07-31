"use client";

import { FormEvent, useState } from "react";
import { AdminCard, inputClass, labelClass, SaveStatus } from "@/components/admin/ui";

export function ChangePasswordForm({ email }: { email: string }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setStatus("error");
      setErrorMessage("A confirmação não bate com a nova senha.");
      return;
    }

    setStatus("saving");
    setErrorMessage(null);
    try {
      const res = await fetch("/api/admin/account", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Erro ao salvar.");
      }
      setStatus("saved");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : null);
    }
  }

  return (
    <AdminCard>
      <h2 className="text-sm font-bold text-ink">Alterar senha de acesso</h2>

      <label className={`${labelClass} mt-4`}>
        E-mail da conta
        <input value={email} disabled className={`${inputClass} text-ink/50`} />
      </label>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <label className={labelClass}>
          Senha atual
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Nova senha
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          Confirmar nova senha
          <input
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputClass}
          />
        </label>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={status === "saving"}
            className="h-11 rounded-full bg-ink px-6 text-sm font-semibold text-white hover:bg-ink/85 disabled:opacity-50"
          >
            {status === "saving" ? "Salvando..." : "Salvar nova senha"}
          </button>
          <SaveStatus status={status} savedLabel="Senha atualizada." />
          {status === "error" && errorMessage && (
            <p className="text-sm font-semibold text-alert">{errorMessage}</p>
          )}
        </div>
      </form>
    </AdminCard>
  );
}
