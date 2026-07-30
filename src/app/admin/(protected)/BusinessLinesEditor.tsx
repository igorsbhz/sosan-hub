"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BusinessLine } from "@/types/admin";
import { AdminCard, inputClass, labelClass, SaveStatus } from "@/components/admin/ui";
import { extractEdgeColor } from "@/lib/extract-edge-color";

function newLine(order: number): BusinessLine {
  return {
    id: `line-${Date.now()}`,
    name: "",
    url: "https://",
    color: "#0f1720",
    backgroundMode: "color",
    logoUrl: null,
    order,
  };
}

export function BusinessLinesEditor({ initialLines }: { initialLines: BusinessLine[] }) {
  const router = useRouter();
  const [lines, setLines] = useState<BusinessLine[]>(initialLines);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  function update(index: number, patch: Partial<BusinessLine>) {
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }

  function move(index: number, dir: -1 | 1) {
    setLines((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function remove(index: number) {
    setLines((prev) => prev.filter((_, i) => i !== index));
  }

  function addLine() {
    setLines((prev) => [...prev, newLine(prev.length)]);
  }

  async function handleLogoUpload(index: number, lineId: string, file: File) {
    setUploadingId(lineId);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      if (!res.ok) throw new Error();
      const { url } = await res.json();
      const edgeColor = await extractEdgeColor(url);
      update(index, { logoUrl: url, ...(edgeColor ? { color: edgeColor } : {}) });
    } finally {
      setUploadingId(null);
    }
  }

  function removeLogo(index: number, line: BusinessLine) {
    // Image mode has nothing to expand without a logo — fall back to color.
    update(index, {
      logoUrl: null,
      backgroundMode: line.backgroundMode === "image" ? "color" : line.backgroundMode,
    });
  }

  async function handleSave() {
    setStatus("saving");
    setErrorMessage(null);
    try {
      const res = await fetch("/api/admin/business-lines", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lines),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Erro ao salvar.");
      }
      setStatus("saved");
      router.refresh();
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : null);
    }
  }

  return (
    <div className="space-y-4">
      {lines.map((line, index) => (
        <AdminCard key={line.id}>
          <div className="flex items-start justify-between gap-3">
            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
              <label className={labelClass}>
                Nome
                <input
                  value={line.name}
                  onChange={(e) => update(index, { name: e.target.value })}
                  className={inputClass}
                  placeholder="Sosan Auto"
                />
              </label>

              <label className={labelClass}>
                URL de destino
                <input
                  value={line.url}
                  onChange={(e) => update(index, { url: e.target.value })}
                  className={inputClass}
                  placeholder="https://auto.sosan.com.br"
                />
              </label>

              <div className={labelClass}>
                Logo (opcional)
                <div className="flex items-center gap-3">
                  {line.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={line.logoUrl}
                      alt=""
                      className="h-10 w-14 rounded border border-line bg-paper object-contain px-1"
                    />
                  ) : (
                    <span className="flex h-10 w-14 items-center justify-center rounded border border-dashed border-line text-[10px] text-ink/35">
                      Sem logo
                    </span>
                  )}
                  <label className="cursor-pointer text-xs font-semibold text-route hover:underline">
                    {uploadingId === line.id ? "Enviando..." : "Enviar"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingId === line.id}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleLogoUpload(index, line.id, file);
                      }}
                    />
                  </label>
                  {line.logoUrl && (
                    <button
                      type="button"
                      onClick={() => removeLogo(index, line)}
                      className="text-xs font-semibold text-alert hover:underline"
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>

              <div className={labelClass}>
                Fundo do botão
                <div className="flex overflow-hidden rounded-lg border border-line">
                  <button
                    type="button"
                    onClick={() => update(index, { backgroundMode: "color" })}
                    className={`flex-1 px-3 py-2 text-xs font-semibold transition-colors ${
                      line.backgroundMode !== "image" ? "bg-ink text-white" : "bg-paper text-ink/60"
                    }`}
                  >
                    Cor sólida
                  </button>
                  <button
                    type="button"
                    disabled={!line.logoUrl}
                    onClick={() => update(index, { backgroundMode: "image" })}
                    className={`flex-1 px-3 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                      line.backgroundMode === "image" ? "bg-ink text-white" : "bg-paper text-ink/60"
                    }`}
                  >
                    Imagem expandida
                  </button>
                </div>
                {!line.logoUrl && (
                  <p className="text-[11px] font-normal text-ink/40">
                    Envie uma logo para usar como fundo em tela cheia.
                  </p>
                )}
              </div>

              <label className={labelClass}>
                {line.backgroundMode === "image" ? "Cor ao redor da imagem" : "Cor do botão"}
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={line.color}
                    onChange={(e) => update(index, { color: e.target.value })}
                    className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-line bg-paper"
                  />
                  <input
                    value={line.color}
                    onChange={(e) => update(index, { color: e.target.value })}
                    className={inputClass}
                  />
                </div>
                {line.backgroundMode === "image" && (
                  <p className="text-[11px] font-normal text-ink/40">
                    Detectada automaticamente a partir da logo enviada. Ajuste se necessário.
                  </p>
                )}
              </label>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  aria-label="Mover para cima"
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-line text-ink/60 hover:bg-paper-dim disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === lines.length - 1}
                  aria-label="Mover para baixo"
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-line text-ink/60 hover:bg-paper-dim disabled:opacity-30"
                >
                  ↓
                </button>
              </div>
              <button
                type="button"
                onClick={() => remove(index)}
                className="text-xs font-semibold text-alert hover:underline"
              >
                Remover
              </button>
            </div>
          </div>
        </AdminCard>
      ))}

      <button
        type="button"
        onClick={addLine}
        className="w-full rounded-2xl border border-dashed border-line py-4 text-sm font-semibold text-ink/60 hover:bg-paper-dim"
      >
        + Adicionar linha de negócio
      </button>

      <div className="flex items-center gap-4 pt-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={status === "saving" || lines.length === 0}
          className="h-11 rounded-full bg-ink px-6 text-sm font-semibold text-white hover:bg-ink/85 disabled:opacity-50"
        >
          {status === "saving" ? "Salvando..." : "Salvar linhas de negócio"}
        </button>
        <SaveStatus status={status} savedLabel="Landing page atualizada." />
        {status === "error" && errorMessage && (
          <p className="text-sm font-semibold text-alert">{errorMessage}</p>
        )}
      </div>
    </div>
  );
}
