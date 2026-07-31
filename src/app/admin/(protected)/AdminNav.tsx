"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Linhas de negócio", exact: true },
  { href: "/admin/layout", label: "Layout" },
  { href: "/admin/marca", label: "Marca" },
  { href: "/admin/conta", label: "Conta" },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/entrar");
    router.refresh();
  }

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-line bg-white sm:h-screen sm:w-60 sm:border-b-0 sm:border-r">
      <div className="flex items-center gap-2 px-5 py-5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-sm font-extrabold text-accent">
          S
        </span>
        <div>
          <p className="text-sm font-extrabold leading-none text-ink">Sosan</p>
          <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-ink/40">
            Backoffice
          </p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 px-3 pb-3">
        {LINKS.map((link) => {
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                active ? "bg-ink text-white" : "text-ink/65 hover:bg-paper-dim"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-col gap-1 border-t border-line px-3 py-3">
        <Link
          href="/"
          target="_blank"
          className="rounded-lg px-3 py-2.5 text-sm font-semibold text-ink/65 hover:bg-paper-dim"
        >
          Ver site →
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-alert hover:bg-paper-dim"
        >
          Sair
        </button>
      </div>
    </aside>
  );
}
