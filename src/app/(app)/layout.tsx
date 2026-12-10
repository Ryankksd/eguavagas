import Link from "next/link";
import { Suspense } from "react";
import { DesktopNav, DesktopNavBase, MobileTabBar, MobileTabBarBase } from "@/components/app-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig } from "@/config/site";
import { logout } from "@/lib/auth/actions";
import { getCurrentUser } from "@/lib/auth/session";

/**
 * Layout das telas logadas. O "esqueleto" (cabeçalho e menus) é estático e
 * aparece na hora; só o nome do usuário espera a sessão (dentro do Suspense).
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col pb-20 md:pb-0">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4">
          <Link href="/painel" className="text-lg font-extrabold text-brand">
            {siteConfig.name}
          </Link>
          <Suspense fallback={<DesktopNavBase pathname="" />}>
            <DesktopNav />
          </Suspense>
          <div className="flex items-center gap-2">
            <Suspense>
              <UserMenu />
            </Suspense>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
      <Suspense fallback={<MobileTabBarBase pathname="" />}>
        <MobileTabBar />
      </Suspense>
    </div>
  );
}

async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) return null;
  const firstName = user.name.split(" ")[0];
  return (
    <form action={logout} className="flex items-center gap-2">
      <span className="hidden text-sm text-muted sm:inline">Olá, {firstName}</span>
      <button type="submit" className="rounded-lg px-2 py-1 text-sm text-muted hover:text-foreground">
        Sair
      </button>
    </form>
  );
}
