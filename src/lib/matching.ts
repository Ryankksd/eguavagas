import type { JobLevel, JobSource, Modality } from "@/lib/domain";
import { containsWord, normalizeText } from "@/lib/text";

/**
 * "Esta vaga combina com os filtros deste usuário?"
 *
 * É uma função PURA: recebe dados e devolve true/false, sem banco nem rede.
 * Por isso é fácil de testar e é usada em dois lugares: na busca diária e
 * quando o usuário salva os filtros (para mostrar vagas dos últimos 7 dias).
 *
 * Regra geral: filtro vazio = "aceito qualquer um".
 */

export type MatchableJob = {
  source: JobSource;
  title: string;
  summary: string;
  city: string | null;
  modality: Modality | null;
  level: JobLevel;
};

export type MatchFilters = {
  keywords: string[];
  excludedKeywords: string[];
  levels: JobLevel[];
  modalities: Modality[];
  cities: string[];
  sources: JobSource[];
};

export function matchesFilters(job: MatchableJob, filters: MatchFilters): boolean {
  // 1. Fonte escolhida pelo usuário.
  if (filters.sources.length > 0 && !filters.sources.includes(job.source)) return false;

  // 2. Palavras proibidas: olhamos só o título ("sênior" no texto da vaga
  //    costuma aparecer em frases como "acompanhado por um sênior").
  if (filters.excludedKeywords.some((word) => containsWord(job.title, word))) return false;

  // 3. Palavras-chave: basta uma aparecer no título ou no resumo.
  if (filters.keywords.length > 0) {
    const text = `${job.title} ${job.summary}`;
    if (!filters.keywords.some((word) => containsWord(text, word))) return false;
  }

  // 4. Nível: vagas sem nível identificado ("outro") ficam de fora quando há filtro.
  if (filters.levels.length > 0 && !filters.levels.includes(job.level)) return false;

  // 5. Modalidade. Vaga sem modalidade informada é tratada como presencial (o caso mais comum).
  const modality = job.modality ?? "presencial";
  if (filters.modalities.length > 0 && !filters.modalities.includes(modality)) return false;

  // 6. Cidade: vagas remotas passam sempre; as outras precisam estar numa cidade aceita.
  if (modality !== "remoto" && filters.cities.length > 0) {
    if (!job.city) return false;
    const jobCity = normalizeText(job.city);
    if (!filters.cities.some((city) => normalizeText(city) === jobCity)) return false;
  }

  return true;
}
