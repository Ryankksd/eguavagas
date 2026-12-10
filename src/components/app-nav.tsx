"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui";

export const NAV_ITEMS = [
  { href: "/painel", label: "Painel", icon: "🏠" },
  { href: "/vagas", label: "Vagas", icon: "✨" },
  { href: "/candidaturas", label: "Quadro", icon: "🗂️" },
  { href: "/filtros", label: "Filtros", icon: "🎯" },
  { href: "/configuracoes", label: "Ajustes", icon: "⚙️" },
] as const;

function useIsActive() {
  const pathname = usePathname();
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`);
}

/** Menu do topo, só no computador. */
export function DesktopNav() {
  const isActive = useIsActive();
  return (
    <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(item.href) ? "page" : undefined}
          className={cn(
            "rounded-lg px-3 py-2 text-sm font-medium transition",
            isActive(item.href) ? "bg-brand/10 text-brand" : "text-muted hover:text-foreground",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/** Barra de abas fixa embaixo, só no celular (fácil de alcançar com o polegar). */
export function MobileTabBar() {
  const isActive = useIsActive();
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5">
        {NAV_ITEMS.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium",
                isActive(item.href) ? "text-brand" : "text-muted",
              )}
            >
              <span aria-hidden className="text-lg leading-none">
                {item.icon}
              </span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
