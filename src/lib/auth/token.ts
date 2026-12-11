/**
 * Funções puras do token de sessão (sem banco nem cookies), fáceis de testar.
 * Usa a Web Crypto API, que existe no Node e no navegador.
 */

export const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 dias ("Lembre-se de mim")
/** Sem "Lembre-se de mim": o cookie some ao fechar o navegador e a sessão vale no máximo 1 dia. */
export const SHORT_SESSION_DURATION_MS = 24 * 60 * 60 * 1000;

/** Token aleatório de 32 bytes (256 bits), em base64url para caber num cookie. */
export function generateSessionToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Buffer.from(bytes).toString("base64url");
}

/** SHA-256 do token. É isso que vai para o banco, nunca o token em si. */
export async function hashSessionToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Buffer.from(digest).toString("hex");
}
