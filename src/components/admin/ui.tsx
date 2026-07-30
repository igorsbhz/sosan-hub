import { ReactNode } from "react";

export const inputClass =
  "h-10 w-full rounded-lg border border-line bg-paper px-3 text-sm font-normal text-ink outline-none focus:border-ink";

export const labelClass = "flex flex-col gap-1.5 text-xs font-semibold text-ink/70";

export function AdminPageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink/55">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function AdminCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-line bg-white p-6 ${className}`}>
      {children}
    </div>
  );
}

export function SaveStatus({
  status,
  savedLabel = "Alterações salvas.",
}: {
  status: "idle" | "saving" | "saved" | "error";
  savedLabel?: string;
}) {
  if (status === "idle") return null;
  if (status === "saving") return <p className="text-sm font-semibold text-ink/50">Salvando...</p>;
  if (status === "saved") return <p className="text-sm font-semibold text-route">{savedLabel}</p>;
  return <p className="text-sm font-semibold text-alert">Erro ao salvar. Tente novamente.</p>;
}
