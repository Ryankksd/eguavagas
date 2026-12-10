"use client";

import { useTheme } from "next-themes";

/** Botão que alterna entre tema claro e escuro. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Alternar tema claro/escuro"
      className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-surface text-lg transition hover:border-brand"
    >
      {/* Os dois ícones existem no HTML; o CSS mostra um ou outro. Assim não há
          diferença entre o HTML do servidor e o do navegador (erro de hidratação). */}
      <span aria-hidden className="dark:hidden">🌙</span>
      <span aria-hidden className="hidden dark:inline">☀️</span>
    </button>
  );
}
