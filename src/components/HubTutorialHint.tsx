"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "sosan-hub-tutorial-dismissed";

export function HubTutorialHint() {
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem(STORAGE_KEY)) return;
    setVisible(true);
    // Flip on the next frame so the entrance transition actually animates
    // instead of starting in its end state.
    requestAnimationFrame(() => setMounted(true));
  }, []);

  function dismiss() {
    setMounted(false);
    window.localStorage.setItem(STORAGE_KEY, "1");
    window.setTimeout(() => setVisible(false), 300);
  }

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4 sm:bottom-10">
      <div
        className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-full border border-white/15 bg-black/40 px-4 py-3 shadow-xl shadow-black/20 backdrop-blur-xl transition-all duration-300 ease-out sm:gap-4 sm:px-6 sm:py-3.5 ${
          mounted ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        <span className="relative flex h-8 w-8 shrink-0 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/40" />
          <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white text-ink shadow-sm">
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-3 w-3">
              <path d="M4 2.5 18.5 9l-6 2.2L15 18l-2.5 1.3L10 12.5 4 15.5V2.5Z" />
            </svg>
          </span>
        </span>

        <p className="text-xs font-semibold leading-snug text-white sm:text-sm">
          Clique na marca que deseja e acesse a loja virtual!
        </p>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Fechar"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/15 hover:text-white"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
