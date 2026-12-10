import { isBrazilianLocation, parseBrazilLocation } from "./brazil";
import { detectLevel, detectModality } from "./detect";
import type { NormalizedJob } from "./types";

/**
 * Greenhouse: sistema de recrutamento usado por muitas empresas de tech.
 * Cada empresa tem uma "job board" com API pública e oficial, feita
 * justamente para sites exibirem as vagas: boards-api.greenhouse.io.
 */

export type GreenhouseResponse = {
  jobs: {
    id: number;
    title: string;
    absolute_url: string;
    location?: { name?: string | null } | null;
    first_published?: string | null;
    updated_at?: string | null;
  }[];
};

export type CareerCompany = {
  /** Identificador da empresa na URL da plataforma. */
  board: string;
  /** Nome exibido no app. */
  name: string;
  /** true = empresa só contrata no Brasil (não precisa checar o local). */
  brazilOnly?: boolean;
};

/** Empresas conferidas em 10/12/2026: existem e têm vagas no Brasil. */
export const GREENHOUSE_COMPANIES: CareerCompany[] = [
  { board: "btgpactual", name: "BTG Pactual", brazilOnly: true },
  { board: "c6bank", name: "C6 Bank", brazilOnly: true },
  { board: "ebanx", name: "EBANX" },
  { board: "inter", name: "Inter", brazilOnly: true },
  { board: "jusbrasil", name: "Jusbrasil", brazilOnly: true },
  { board: "quintoandar", name: "QuintoAndar" },
  { board: "stone", name: "Stone", brazilOnly: true },
  { board: "vtex", name: "VTEX" },
  { board: "gympass", name: "Wellhub (Gympass)" },
  { board: "wildlifestudios", name: "Wildlife Studios", brazilOnly: true },
  { board: "xpinc", name: "XP Inc.", brazilOnly: true },
];

export function normalizeGreenhouse(data: GreenhouseResponse, company: CareerCompany): NormalizedJob[] {
  return data.jobs
    .filter((job) => company.brazilOnly || isBrazilianLocation(job.location?.name))
    .map((job) => {
      const location = job.location?.name ?? null;
      const { city, state } = parseBrazilLocation(location);
      const published = job.first_published ?? job.updated_at;
      return {
        source: "empresas" as const,
        externalId: `greenhouse:${company.board}:${job.id}`,
        title: job.title.trim(),
        company: company.name,
        url: job.absolute_url,
        city,
        state,
        modality: detectModality(location, job.title),
        level: detectLevel(job.title),
        summary: location ? `Local: ${location}` : "",
        publishedAt: published ? new Date(published) : null,
      };
    });
}
