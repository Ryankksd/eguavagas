import { stripHtml, truncate } from "@/lib/text";
import { detectLevel } from "./detect";
import { fetchJson } from "./http";
import { type JobSourceAdapter, type NormalizedJob, SUMMARY_MAX_LENGTH } from "./types";

/**
 * Remotive: vagas remotas internacionais.
 *
 * ATENÇÃO aos termos de uso: a Remotive pede no máximo 4 chamadas por dia,
 * exige link e crédito para ela, e PROÍBE exibir as vagas para coletar
 * cadastros. Como este app exige conta, a fonte vem desligada
 * (REMOTIVE_ENABLED=false) e só deve ser ligada para uso pessoal.
 */
const REMOTIVE_URL = "https://remotive.com/api/remote-jobs?category=software-dev&limit=100";

export type RemotiveJob = {
  id: number;
  url: string;
  title: string;
  company_name: string;
  publication_date?: string | null;
  candidate_required_location?: string | null;
  description?: string | null;
};

export type RemotiveResponse = { jobs: RemotiveJob[] };

export function normalizeRemotive(response: RemotiveResponse): NormalizedJob[] {
  return response.jobs.map((job) => ({
    source: "remotive",
    externalId: String(job.id),
    title: job.title.trim(),
    company: job.company_name.trim(),
    url: job.url,
    city: null,
    state: null,
    modality: "remoto",
    level: detectLevel(job.title),
    summary: truncate(
      [job.candidate_required_location && `Local: ${job.candidate_required_location}.`, stripHtml(job.description ?? "")]
        .filter(Boolean)
        .join(" "),
      SUMMARY_MAX_LENGTH,
    ),
    // A Remotive manda a data sem fuso; ela é UTC.
    publishedAt: job.publication_date ? new Date(`${job.publication_date}Z`) : null,
  }));
}

export const remotiveSource: JobSourceAdapter = {
  id: "remotive",
  label: "Remotive",
  async fetchJobs() {
    return normalizeRemotive(await fetchJson<RemotiveResponse>(REMOTIVE_URL));
  },
};
