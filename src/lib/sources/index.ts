import type { JobSource } from "@/db/schema";
import { features } from "@/lib/env";
import { githubSource } from "./github";
import { gupySource } from "./gupy";
import { remotiveSource } from "./remotive";
import type { JobSourceAdapter } from "./types";

/** Todas as fontes conhecidas. Para criar uma nova, basta adicioná-la aqui. */
export const ALL_SOURCES: Record<JobSource, JobSourceAdapter> = {
  gupy: gupySource,
  github: githubSource,
  remotive: remotiveSource,
};

export const SOURCE_LABELS: Record<JobSource, string> = {
  gupy: "Gupy",
  github: "GitHub",
  remotive: "Remotive",
};

/** Fontes ligadas neste ambiente (a Remotive depende de REMOTIVE_ENABLED). */
export function enabledSources(): JobSourceAdapter[] {
  return Object.values(ALL_SOURCES).filter((s) => s.id !== "remotive" || features.remotive);
}

export type { NormalizedJob } from "./types";
