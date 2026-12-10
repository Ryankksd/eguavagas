"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Envolve o app para permitir tema claro/escuro.
 * Começa seguindo o tema do sistema e lembra a escolha do usuário (localStorage).
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  );
}
