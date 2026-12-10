import type { JobLevel, Modality } from "@/db/schema";
import { normalizeText } from "@/lib/text";

/**
 * Detecção de nível e modalidade a partir de texto livre (título, labels).
 * As regras ficam em listas para ficar fácil de ler, testar e ampliar.
 * A ordem importa: a primeira regra que bater vence.
 */

const LEVEL_RULES: [JobLevel, RegExp][] = [
  // Vagas pleno/sênior/especialista não são júnior, mesmo citando "júnior" no texto.
  ["outro", /\b(senior|sr|pleno|especialista|lead|lider|head|staff|principal|coordenador|gerente|cto)\b/],
  ["estagio", /\b(estagio|estagiari[oa]s?|intern|internship)\b/],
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

// Rótulos em português para mostrar na tela.
export const LEVEL_LABELS: Record<JobLevel, string> = {
  estagio: "Estágio",
  junior: "Júnior",
  trainee: "Trainee",
  outro: "Outro",
};

export const MODALITY_LABELS: Record<Modality, string> = {
  remoto: "Remoto",
  hibrido: "Híbrido",
  presencial: "Presencial",
};
