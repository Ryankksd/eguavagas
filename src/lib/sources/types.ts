import type { JobLevel, JobSource, Modality } from "@/lib/domain";

/**
 * Formato padrão de vaga. Cada fonte converte a resposta da sua API para
 * este formato; o resto do app só conhece NormalizedJob.
 * Para adicionar uma fonte nova: criar um arquivo com fetch + normalize e
 * registrar em sources/index.ts.
 */
export type NormalizedJob = {
  source: JobSource;
  externalId: string;
  title: string;
  company: string;
  url: string;
  city: string | null;
  state: string | null;
  modality: Modality | null;
  level: JobLevel;
  summary: string;
  publishedAt: Date | null;
};

export type FetchContext = {
  /** Termos de busca (palavras-chave somadas de todos os usuários). */
  terms: string[];
};

export type JobSourceAdapter = {
  id: JobSource;
  label: string;
  fetchJobs: (ctx: FetchContext) => Promise<NormalizedJob[]>;
};

export const SUMMARY_MAX_LENGTH = 500;
