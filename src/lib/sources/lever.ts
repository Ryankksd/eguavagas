import type { Modality } from "@/lib/domain";
import { truncate } from "@/lib/text";
import { parseBrazilLocation } from "./brazil";
import type { CareerCompany } from "./greenhouse";
import { detectLevel, detectModality } from "./detect";
import { type NormalizedJob, SUMMARY_MAX_LENGTH } from "./types";

/**
 * Lever: outro sistema de recrutamento com API pública oficial de vagas
 * (api.lever.co/v0/postings/<empresa>). Cada vaga já diz o país e a modalidade.
 */

export type LeverPosting = {
  id: string;
  text: string;
  hostedUrl: string;
  createdAt?: number;
  country?: string | null;
  workplaceType?: string | null;
  categories?: { location?: string | null; commitment?: string | null } | null;
  descriptionPlain?: string | null;
};

/** Empresas conferidas em 10/12/2026. */
export const LEVER_COMPANIES: CareerCompany[] = [
  { board: "ciandt", name: "CI&T" },
  { board: "neon", name: "Neon", brazilOnly: true },
  { board: "swile", name: "Swile" },
];

const WORKPLACE_TO_MODALITY: Record<string, Modality> = {
  remote: "remoto",
  hybrid: "hibrido",
  onsite: "presencial",
  "on-site": "presencial",
};

/** "[Job 32948] Analista Júnior" ou "[29753] - Dev" -> sem o código interno. */
function cleanTitle(title: string): string {
  return title.replace(/^\s*\[[^\]]*\]\s*-?\s*/, "").trim();
}

export function normalizeLever(postings: LeverPosting[], company: CareerCompany): NormalizedJob[] {
  return postings
    .filter((p) => company.brazilOnly || p.country === "BR")
    .map((p) => {
      const title = cleanTitle(p.text);
      const location = p.categories?.location ?? null;
      const { city, state } = parseBrazilLocation(location);
      return {
        source: "empresas" as const,
        externalId: `lever:${company.board}:${p.id}`,
        title,
        company: company.name,
        url: p.hostedUrl,
        city,
        state,
        modality: WORKPLACE_TO_MODALITY[p.workplaceType ?? ""] ?? detectModality(location, title),
        level: detectLevel(title),
        summary: truncate((p.descriptionPlain ?? "").replace(/\s+/g, " ").trim(), SUMMARY_MAX_LENGTH),
        publishedAt: p.createdAt ? new Date(p.createdAt) : null,
      };
    });
}
