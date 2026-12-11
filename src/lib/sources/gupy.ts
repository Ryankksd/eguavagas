import type { JobLevel, Modality } from "@/lib/domain";
import { stripHtml, truncate } from "@/lib/text";
import { detectLevel, detectModality } from "./detect";
import { fetchJson } from "./http";
import { type JobSourceAdapter, type NormalizedJob, SUMMARY_MAX_LENGTH } from "./types";

/**
 * Gupy: busca pública do Portal de Vagas (portal.gupy.io), a mesma usada pelo
 * site deles, sem login. O antigo endereço portal.api.gupy.io deixou de responder.
 */
const GUPY_SEARCH_URL = "https://portal.gupy.io/api/job-search/jobs";
const PAGE_SIZE = 100;

/** Só os campos que usamos da resposta da Gupy. */
export type GupyJob = {
  id: number;
  name: string;
  description?: string | null;
  careerPageName?: string | null;
  type?: string | null;
  publishedDate?: string | null;
  workplaceType?: string | null;
  city?: string | null;
  state?: string | null;
  jobUrl: string;
};

export type GupyResponse = { data: GupyJob[] };

const TYPE_TO_LEVEL: Record<string, JobLevel> = {
  vacancy_type_internship: "estagio",
  vacancy_type_trainee: "trainee",
  vacancy_type_junior: "junior",
  vacancy_type_apprentice: "estagio",
};

const WORKPLACE_TO_MODALITY: Record<string, Modality> = {
  remote: "remoto",
  hybrid: "hibrido",
  "on-site": "presencial",
};

export function normalizeGupy(response: GupyResponse): NormalizedJob[] {
  return response.data.map((job) => ({
    source: "gupy",
    externalId: String(job.id),
    title: job.name.trim(),
    company: job.careerPageName?.trim() || "Empresa não informada",
    // Remove parâmetros de rastreamento da URL.
    url: job.jobUrl.split("?")[0],
    city: job.city?.trim() || null,
    state: job.state?.trim() || null,
    modality: WORKPLACE_TO_MODALITY[job.workplaceType ?? ""] ?? detectModality(job.name),
    // O tipo da vaga na Gupy é mais confiável que o título; se não ajudar, lemos o título.
    level: TYPE_TO_LEVEL[job.type ?? ""] ?? detectLevel(job.name),
    summary: truncate(stripHtml(job.description ?? ""), SUMMARY_MAX_LENGTH),
    publishedAt: job.publishedDate ? new Date(job.publishedDate) : null,
  }));
}

/**
 * Termos usados sempre, além das palavras-chave dos usuários. A busca da Gupy
 * exige um termo; estes cobrem todos os níveis e as áreas mais comuns.
 */
const BASE_TERMS = [
  "estágio", "aprendiz", "trainee", "júnior", "pleno", "sênior",
  "analista", "assistente", "auxiliar", "técnico", "desenvolvedor", "engenheiro",
  "vendedor", "atendente", "gerente", "coordenador",
];
const MAX_TERMS = 50;

export const gupySource: JobSourceAdapter = {
  id: "gupy",
  label: "Gupy",
  async fetchJobs({ terms }) {
    // Termos gerais primeiro (cobrem todo mundo); depois as palavras dos usuários.
    const allTerms = [...new Set([...BASE_TERMS, ...terms].map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, MAX_TERMS);
    const byId = new Map<string, NormalizedJob>();

    // Um termo por vez (sem paralelismo) para não sobrecarregar a API deles.
    for (const term of allTerms) {
      const params = new URLSearchParams({ jobName: term, limit: String(PAGE_SIZE), offset: "0" });
      const response = await fetchJson<GupyResponse>(`${GUPY_SEARCH_URL}?${params}`);
      for (const job of normalizeGupy(response)) byId.set(job.externalId, job);
    }
    return [...byId.values()];
  },
};
