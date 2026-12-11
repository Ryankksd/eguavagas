import type { JobLevel, Modality } from "@/lib/domain";
import { normalizeText } from "@/lib/text";

/**
 * Detecção de nível e modalidade a partir de texto livre (título, labels).
 * As regras ficam em listas para ficar fácil de ler, testar e ampliar.
 * A ordem importa: a primeira regra que bater vence.
 */

const LEVEL_RULES: [JobLevel, RegExp][] = [
  // Do nível mais alto para o mais baixo: "Analista Júnior/Pleno" conta como pleno.
  ["especialista", /\b(especialista|specialist|lead|tech lead|lider|lideranca|head|staff|principal|coordenador[a]?|gerente|manager|diretor[a]?|director|cto|supervisor[a]?)\b/],
  ["senior", /\b(senior|sr)\b/],
  ["pleno", /\b(pleno|mid[- ]level)\b/],
  ["estagio", /\b(estagio|estagiari[oa]s?|intern|internship|aprendiz)\b/],
  ["trainee", /\btrainee\b/],
  ["junior", /\b(junior|jr\.?|entry[- ]level|iniciante)\b/],
];

const MODALITY_RULES: [Modality, RegExp][] = [
  ["hibrido", /\b(hibrido|hybrid)\b/],
  ["remoto", /\b(remoto|remota|remote|home ?office|anywhere|100% remoto|teletrabalho)\b/],
  ["presencial", /\b(presencial|on-?site|alocado|in-?office)\b/],
];

export function detectLevel(...texts: (string | null | undefined)[]): JobLevel {
  const text = normalizeText(texts.filter(Boolean).join(" "));
  for (const [level, pattern] of LEVEL_RULES) {
    if (pattern.test(text)) return level;
  }
  return "outro";
}

export function detectModality(...texts: (string | null | undefined)[]): Modality | null {
  const text = normalizeText(texts.filter(Boolean).join(" "));
  for (const [modality, pattern] of MODALITY_RULES) {
    if (pattern.test(text)) return modality;
  }
  return null;
}


export { LEVEL_LABELS, MODALITY_LABELS } from "@/lib/domain";
