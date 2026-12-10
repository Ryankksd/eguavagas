import { isRecent } from "./brazil";
import { GREENHOUSE_COMPANIES, type GreenhouseResponse, normalizeGreenhouse } from "./greenhouse";
import { fetchJson } from "./http";
import { LEVER_COMPANIES, type LeverPosting, normalizeLever } from "./lever";
import type { JobSourceAdapter, NormalizedJob } from "./types";

/**
 * Fonte "Sites das empresas": vagas direto das páginas de carreira de empresas
 * brasileiras de tech, pelas APIs públicas do Greenhouse e do Lever.
 * Para a pessoa usuária é uma fonte só; por dentro são duas plataformas.
 */
export const empresasSource: JobSourceAdapter = {
  id: "empresas",
  label: "Sites das empresas",
  async fetchJobs() {
    const requests: Promise<NormalizedJob[]>[] = [
      ...GREENHOUSE_COMPANIES.map(async (company) =>
        normalizeGreenhouse(
          await fetchJson<GreenhouseResponse>(`https://boards-api.greenhouse.io/v1/boards/${company.board}/jobs`),
          company,
        ),
      ),
      ...LEVER_COMPANIES.map(async (company) =>
        normalizeLever(
          await fetchJson<LeverPosting[]>(`https://api.lever.co/v0/postings/${company.board}?mode=json`),
          company,
        ),
      ),
    ];

    // Uma empresa fora do ar não atrapalha as outras.
    const results = await Promise.allSettled(requests);
    const jobs = results
      .flatMap((r) => (r.status === "fulfilled" ? r.value : []))
      // Páginas de carreira mantêm vagas abertas por meses; só interessam as recentes.
      .filter((job) => isRecent(job.publishedAt));

    if (jobs.length === 0) {
      const firstError = results.find((r) => r.status === "rejected");
      if (firstError) throw firstError.reason;
    }
    return jobs;
  },
};
