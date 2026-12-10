import { siteConfig } from "@/config/site";

/**
 * GET de JSON com tempo limite. Se a fonte demorar ou falhar, lança um erro
 * com mensagem curta, que vai parar no registro da busca diária.
 */
export async function fetchJson<T>(url: string, headers: Record<string, string> = {}, timeoutMs = 20_000): Promise<T> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      // Identifica o app para os donos das APIs (boa prática de "bom vizinho").
      "User-Agent": `${siteConfig.name}/1.0 (+${siteConfig.url})`,
      ...headers,
    },
    signal: AbortSignal.timeout(timeoutMs),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} em ${new URL(url).host}`);
  }
  return (await response.json()) as T;
}
