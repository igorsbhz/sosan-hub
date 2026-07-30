"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm({ from }: { from: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Não foi possível entrar.");
      }

      router.push(from || "/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-2xl border border-line bg-white p-8">
      <p className="text-xs font-bold uppercase tracking-wide text-route">Backoffice</p>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink">Entrar</h1>
      <p className="mt-1 text-sm text-ink/55">Acesso restrito à equipe Sosan.</p>

      <label className="mt-6 flex flex-col gap-1.5 text-sm font-semibold text-ink/80">
        Senha
        <input
          type="password"
          required
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="h-11 w-full rounded-lg border border-line bg-paper px-3.5 text-sm font-normal text-ink outline-none focus:border-ink"
        />
      </label>

      {error && <p className="mt-3 text-sm font-semibold text-alert">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="mt-6 h-11 w-full rounded-full bg-ink text-sm font-semibold text-white transition-colors hover:bg-ink/85 disabled:opacity-50"
      >
        {loading ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
