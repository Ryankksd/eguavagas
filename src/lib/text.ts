/** Utilitários de texto usados na normalização e no filtro de vagas. */

/** Minúsculas e sem acentos: "Estágio Júnior" -> "estagio junior". */
export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** Escapa caracteres especiais para usar um texto dentro de uma RegExp. */
function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Procura a palavra inteira (sem acentos e sem diferenciar maiúsculas).
 * "ti" encontra "Suporte de TI", mas não "atividades".
 */
export function containsWord(text: string, word: string): boolean {
  const needle = normalizeText(word);
  if (!needle) return false;
  // Letras/números antes e depois não podem existir (fronteira de palavra com acentos já removidos).
  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(needle)}($|[^a-z0-9])`);
  return pattern.test(normalizeText(text));
}

/** Remove tags HTML e entidades simples, deixando só o texto. */
export function stripHtml(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    // Tag cortada no fim (texto truncado pela API): "... <p dir="ltr" sty"
    .replace(/<[a-z/!][^>]*$/i, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** Remove a marcação mais comum de Markdown (títulos, negrito, links). */
export function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#*_`>|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Corta o texto num limite, sem quebrar no meio da palavra. */
export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : max).trimEnd()}…`;
}
