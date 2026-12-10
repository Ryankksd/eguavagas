import { type NextRequest, NextResponse } from "next/server";
import { PROTECTED_PREFIXES, SESSION_COOKIE } from "@/lib/auth/constants";

/**
 * Proxy (o antigo "middleware" do Next.js): roda antes de cada página.
 *
 * Faz só uma checagem RÁPIDA e otimista: "existe cookie de sessão?". Se não
 * existir, manda para o login guardando a página de destino.
 * A checagem de verdade (sessão válida no banco) acontece em requireUser(),
 * dentro de cada página e Server Action. Assim o proxy não consulta o banco
 * a cada requisição.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (isProtected && !request.cookies.has(SESSION_COOKIE)) {
    const loginUrl = new URL("/entrar", request.url);
    loginUrl.searchParams.set("redirectTo", pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Não roda em APIs, arquivos estáticos, service worker e ícones.
  matcher: ["/((?!api|_next/static|_next/image|sw.js|manifest.webmanifest|icons|favicon.ico).*)"],
};
