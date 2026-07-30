"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GridLayout } from "@/types/admin";
import { gridDimensions } from "@/lib/grid-dimensions";
import { AdminCard, SaveStatus } from "@/components/admin/ui";

const LAYOUT_OPTIONS: { value: GridLayout; label: string; description: string }[] = [
  { value: "auto", label: "Automático", description: "Ajusta sozinho conforme a quantidade de linhas." },
  { value: "row", label: "Lado a lado", description: "Uma única linha, colunas iguais lado a lado." },
  { value: "column", label: "Empilhado", description: "Uma única coluna, uma abaixo da outra." },
  { value: "grid", label: "Mosaico", description: "Grade equilibrada, tipo tabuleiro." },
];

function LayoutIcon({ layout }: { layout: GridLayout }) {
  const cell = "rounded-[3px] bg-current";

  if (layout === "row") {
    return (
      <div className="flex h-10 w-16 gap-1">
        <div className={`${cell} flex-1`} />
        <div className={`${cell} flex-1`} />
        <div className={`${cell} flex-1`} />
      </div>
    );
  }

  if (layout === "column") {
    return (
      <div className="flex h-10 w-16 flex-col gap-1">
        <div className={`${cell} flex-1`} />
        <div className={`${cell} flex-1`} />
        <div className={`${cell} flex-1`} />
      </div>
    );
  }

  if (layout === "grid") {
    return (
      <div className="grid h-10 w-16 grid-cols-2 grid-rows-2 gap-1">
        <div className={cell} />
        <div className={cell} />
        <div className={cell} />
        <div className={cell} />
      </div>
    );
  }

  // auto — asymmetric preview to signal "it adapts on its own"
  return (
    <div className="flex h-10 w-16 flex-col gap-1">
      <div className={`${cell} flex-1`} />
      <div className="flex flex-1 gap-1">
        <div className={`${cell} flex-1`} />
        <div className={`${cell} flex-1`} />
      </div>
    </div>
  );
}

export function LayoutSettingsForm({
  gridLayout,
  lineCount,
}: {
  gridLayout: GridLayout;
  lineCount: number;
}) {
  const router = useRouter();
  const [value, setValue] = useState<GridLayout>(gridLayout);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function selectLayout(next: GridLayout) {
    setValue(next);
    setStatus("saving");
    try {
      const res = await fetch("/api/admin/layout-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gridLayout: next }),
      });
      if (!res.ok) throw new Error();
      setStatus("saved");
      router.refresh();
    } catch {
      setStatus("error");
    }
  }

  const { columns, rows } = gridDimensions(lineCount, value);
  const previewCount = Math.max(lineCount, 1);

  return (
    <div className="space-y-6">
      <AdminCard>
        <h2 className="text-sm font-bold text-ink">Organização da grade</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {LAYOUT_OPTIONS.map((option) => {
            const selected = value === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => selectLayout(option.value)}
                className={`flex flex-col items-center gap-3 rounded-xl border p-4 text-center transition-colors ${
                  selected
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-paper text-ink/35 hover:bg-paper-dim"
                }`}
              >
                <LayoutIcon layout={option.value} />
                <span className={`text-sm font-semibold ${selected ? "text-white" : "text-ink"}`}>
                  {option.label}
                </span>
                <span className={`text-xs leading-snug ${selected ? "text-white/70" : "text-ink/50"}`}>
                  {option.description}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-3">
          <SaveStatus status={status} savedLabel="Layout atualizado." />
        </div>
      </AdminCard>

      <AdminCard>
        <h2 className="text-sm font-bold text-ink">Pré-visualização</h2>
        <p className="mt-1 text-xs text-ink/50">
          Com {lineCount} {lineCount === 1 ? "linha de negócio" : "linhas de negócio"} cadastrada
          {lineCount === 1 ? "" : "s"}.
        </p>
        <div
          className="mt-4 grid aspect-video gap-1 overflow-hidden rounded-lg border border-line bg-line"
          style={{
            gridTemplateColumns: `repeat(${columns}, 1fr)`,
            gridTemplateRows: `repeat(${rows}, 1fr)`,
          }}
        >
          {Array.from({ length: previewCount }).map((_, i) => (
            <div key={i} className="bg-paper-dim" />
          ))}
        </div>
      </AdminCard>
    </div>
  );
}
