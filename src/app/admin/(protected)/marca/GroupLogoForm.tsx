"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdminCard, SaveStatus } from "@/components/admin/ui";
import { Wordmark } from "@/components/layout/Wordmark";

export function GroupLogoForm({ logoUrl }: { logoUrl: string | null }) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function saveLogoUrl(url: string | null) {
    setStatus("saving");
    try {
      const res = await fetch("/api/admin/group-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logoUrl: url }),
      });
      if (!res.ok) throw new Error();
      setStatus("saved");
      router.refresh();
    } catch {
      setStatus("error");
    }
  }

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      if (!res.ok) throw new Error();
      const { url } = await res.json();
      await saveLogoUrl(url);
    } catch {
      setStatus("error");
    } finally {
      setUploading(false);
    }
  }

  return (
    <AdminCard>
      <h2 className="text-sm font-bold text-ink">Logo do grupo</h2>
      <div className="mt-3 flex items-center gap-4">
        <div className="flex h-16 items-center rounded-lg border border-line bg-paper px-5">
          <Wordmark logoUrl={logoUrl} />
        </div>
        <div className="flex flex-col items-start gap-1.5">
          <label className="text-sm font-semibold text-route hover:underline cursor-pointer">
            {uploading ? "Enviando..." : "Enviar nova logo"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUpload(file);
              }}
            />
          </label>
          {logoUrl && (
            <button
              type="button"
              onClick={() => saveLogoUrl(null)}
              className="text-sm font-semibold text-alert hover:underline"
            >
              Remover logo
            </button>
          )}
        </div>
      </div>
      <p className="mt-3 text-xs text-ink/45">PNG ou SVG, fundo transparente recomendado.</p>
      <div className="mt-3">
        <SaveStatus status={status} savedLabel="Logo do grupo atualizada." />
      </div>
    </AdminCard>
  );
}
