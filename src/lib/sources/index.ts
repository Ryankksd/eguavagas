import type { JobSource } from "@/lib/domain";
import { features } from "@/lib/env";
import { adzunaSource } from "./adzuna";
import { empresasSource } from "./empresas";
import { githubSource } from "./github";
import { gupySource } from "./gupy";
import { remotiveSource } from "./remotive";
import type { JobSourceAdapter } from "./types";

/** Todas as fontes conhecidas. Para criar uma nova, basta adicioná-la aqui. */
export const ALL_SOURCES: Record<JobSource, JobSourceAdapter> = {
  gupy: gupySource,
  github: githubSource,
  empresas: empresasSource,
  adzuna: adzunaSource,
  remotive: remotiveSource,
};

export { SOURCE_LABELS } from "@/lib/domain";

/** Fontes que dependem de configuração (chave ou liberação) neste servidor. */
export function isSourceAvailable(id: JobSource): boolean {
  if (id === "remotive") return features.remotive;
  if (id === "adzuna") return features.adzuna;
  return true;
}

/** Fontes ligadas neste ambiente. */
export function enabledSources(): JobSourceAdapter[] {
  return Object.values(ALL_SOURCES).filter((s) => isSourceAvailable(s.id));
}

export type { NormalizedJob } from "./types";
