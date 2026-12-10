import { siteConfig } from "@/config/site";

/** Nome do cookie de sessão. Fica separado para o proxy.ts poder importar sem puxar o banco. */
export const SESSION_COOKIE = `${siteConfig.slug}_session`;

/** Para onde o usuário vai depois de entrar. */
export const HOME_AFTER_LOGIN = "/painel";

/** Rotas que exigem login (o proxy.ts redireciona quem não tem cookie de sessão). */
export const PROTECTED_PREFIXES = ["/painel", "/vagas", "/candidaturas", "/filtros", "/configuracoes"];

/**
 * Só aceita caminhos internos ("/painel"), nunca URLs externas ("https://golpe.com"
 * ou "//golpe.com"). Sem isso, um link de login malicioso poderia mandar o usuário
 * para outro site depois de entrar (ataque de "open redirect").
 */
export function safeRedirectPath(value: unknown): string {
  if (typeof value !== "string") return HOME_AFTER_LOGIN;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return HOME_AFTER_LOGIN;
  return value;
}
