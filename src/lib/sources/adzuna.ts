import { env, features } from "@/lib/env";
import { normalizeText, stripHtml, truncate } from "@/lib/text";
import { detectLevel, detectModality } from "./detect";
import { fetchJson } from "./http";
import { type JobSourceAdapter, type NormalizedJob, SUMMARY_MAX_LENGTH } from "./types";

/**
 * Adzuna: buscador que junta vagas de vários sites de emprego do Brasil.
 * API oficial com chave gratuita (developer.adzuna.com).
 *
 * Termos de uso: o uso para "busca pessoal de emprego" é permitido, e cada
 * vaga exibida precisa mostrar "Adzuna" com link para o site deles. Por isso
 * o selo da fonte vira um link no card da vaga (ver job-card.tsx).
 */

export type AdzunaResponse = {
  results: {
    id: string;
    title: string;
    description?: string | null;
    created?: string | null;
    redirect_url: string;
    company?: { display_name?: string | null } | null;
    location?: { display_name?: string | null; area?: string[] | null } | null;
  }[];
};

const STATE_TO_UF: Record<string, string> = {
  acre: "AC", alagoas: "AL", amapa: "AP", amazonas: "AM", bahia: "BA", ceara: "CE",
  "distrito federal": "DF", "espirito santo": "ES", goias: "GO", maranhao: "MA",
  "mato grosso": "MT", "mato grosso do sul": "MS", "minas gerais": "MG", para: "PA",
  paraiba: "PB", parana: "PR", pernambuco: "PE", piaui: "PI", "rio de janeiro": "RJ",
  "rio grande do norte": "RN", "rio grande do sul": "RS", rondonia: "RO", roraima: "RR",
  "santa catarina": "SC", "sao paulo": "SP", sergipe: "SE", tocantins: "TO",
};

/** area = ["Brasil", "Pará", "Belém"] -> cidade "Belém", estado "PA". */
function parseArea(area: string[] | null | undefined): { city: string | null; state: string | null } {
  if (!area || area.length < 2) return { city: null, state: null };
  const state = STATE_TO_UF[normalizeText(area[1])] ?? null;
  const city = area.length >= 3 ? area[area.length - 1] : null;
  return { city, state };
}

export function normalizeAdzuna(data: AdzunaResponse): NormalizedJob[] {
  return data.results.map((job) => {
    const description = stripHtml(job.description ?? "");
    const title = stripHtml(job.title);
    return {
      source: "adzuna" as const,
      externalId: String(job.id),
      title,
      company: job.company?.display_name?.trim() || "Empresa não informada",
      url: job.redirect_url,
      ...parseArea(job.location?.area),
      modality: detectModality(title, description),
      level: detectLevel(title),
      summary: truncate(description, SUMMARY_MAX_LENGTH),
      publishedAt: job.created ? new Date(job.created) : null,
    };
  });
}

/** Termos fixos + palavras-chave dos usuários, limitados para respeitar a cota grátis. */
const BASE_TERMS = ["estágio", "júnior", "pleno", "sênior"];
const MAX_QUERIES = 8;

export const adzunaSource: JobSourceAdapter = {
  id: "adzuna",
  label: "Adzuna",
  async fetchJobs({ terms }) {
    if (!features.adzuna) return [];
    const queries = [...new Set([...BASE_TERMS, ...terms].map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(
      0,
      MAX_QUERIES,
    );

    const jobs = new Map<string, NormalizedJob>();
    // Uma busca por vez: a cota da chave grátis limita requisições por minuto.
    for (const what of queries) {
      const params = new URLSearchParams({
        app_id: env.ADZUNA_APP_ID ?? "",
        app_key: env.ADZUNA_APP_KEY ?? "",
        what,
        results_per_page: "50",
        max_days_old: "7",
        sort_by: "date",
        "content-type": "application/json",
      });
      const data = await fetchJson<AdzunaResponse>(`https://api.adzuna.com/v1/api/jobs/br/search/1?${params}`);
      for (const job of normalizeAdzuna(data)) jobs.set(job.externalId, job);
    }
    return [...jobs.values()];
  },
};
