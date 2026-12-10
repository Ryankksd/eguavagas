import { normalizeText } from "@/lib/text";

/**
 * Ajuda a interpretar o campo "local" das páginas de carreira (Greenhouse/Lever),
 * que vem em formatos variados: "São Paulo, SP", "Curitiba | On-site",
 * "Brazil (São Paulo - Hybrid)", "London, UK"...
 */

const UFS = new Set(
  "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" "),
);

/** Palavras que indicam claramente outro país. */
const FOREIGN =
  /\b(us|usa|united states|uk|united kingdom|london|mexico|ciudad|cdmx|colombia|bogota|argentina|buenos aires|chile|santiago|peru|lima|uruguay|montevideo|spain|espana|barcelona|madrid|portugal|lisbon|lisboa|france|paris|montpellier|germany|berlin|india|canada|toronto|singapore|emea|europe)\b/;

/** Sinais de que o local é no Brasil. */
const BRAZIL =
  /\b(brasil|brazil|remoto|sao paulo|rio de janeiro|belo horizonte|curitiba|porto alegre|florianopolis|recife|salvador|fortaleza|belem|ananindeua|brasilia|campinas|goiania|manaus|vitoria|natal|joao pessoa|maceio|teresina|sao luis|cuiaba|campo grande|uberlandia|ribeirao preto|sorocaba|joinville|blumenau|londrina|maringa|santos|barueri|osasco)\b/;

export function isBrazilianLocation(location: string | null | undefined): boolean {
  if (!location) return false;
  const text = normalizeText(location);
  if (FOREIGN.test(text)) return false;
  if (BRAZIL.test(text)) return true;
  // "Cidade, UF" ou "Cidade - UF"
  const uf = location.match(/[,\-–]\s*([A-Za-z]{2})\b/);
  return Boolean(uf && UFS.has(uf[1].toUpperCase()));
}

const NOT_A_CITY = /^(brasil|brazil|remoto|remote|hibrido|hybrid|presencial|on-?site|home ?office|latam|anywhere)$/;

/**
 * Extrai cidade e estado do primeiro local citado.
 * "Brazil (São Paulo - Hybrid)" -> São Paulo | "Belo Horizonte, MG; São Paulo, SP" -> Belo Horizonte/MG
 */
export function parseBrazilLocation(location: string | null | undefined): { city: string | null; state: string | null } {
  if (!location) return { city: null, state: null };
  const inParens = location.match(/\(([^)]+)\)/);
  const first = (inParens ? inParens[1] : location).split(/\s*(?:[;|]|\bor\b|\bou\b)\s*/i)[0];
  const parts = first
    .split(/\s*[,\-–/]\s*/)
    .map((p) => p.trim())
    .filter((p) => p && !NOT_A_CITY.test(normalizeText(p)));
  if (parts.length === 0) return { city: null, state: null };
  const [city, maybeState] = parts;
  const state = maybeState && UFS.has(maybeState.toUpperCase()) ? maybeState.toUpperCase() : null;
  return { city, state };
}

/** Vagas abertas há mais tempo que isso são ignoradas (páginas de carreira guardam vagas antigas). */
export const MAX_JOB_AGE_DAYS = 30;

export function isRecent(date: Date | null, now = Date.now()): boolean {
  return date !== null && now - date.getTime() <= MAX_JOB_AGE_DAYS * 24 * 60 * 60 * 1000;
}
