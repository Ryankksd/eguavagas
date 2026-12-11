import "server-only";
import { and, count, desc, eq, gte, ilike, ne, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { jobMatches, jobs } from "@/db/schema";
import type { JobLevel, JobSource, MatchStatus, Modality } from "@/lib/domain";
import { startOfTodayInBrazil } from "@/lib/format";

/** Abas da tela de vagas. */
export const JOB_TABS = ["novas", "salvas", "todas", "descartadas"] as const;
export type JobTab = (typeof JOB_TABS)[number];

export type JobListFilters = {
  tab: JobTab;
  source?: JobSource;
  modality?: Modality;
  level?: JobLevel;
  q?: string;
  /** Página da lista, começando em 1. */
  page?: number;
};

/** Vagas por página: listas menores carregam bem mais rápido. */
export const JOBS_PAGE_SIZE = 30;

export type UserJob = Awaited<ReturnType<typeof listUserJobs>>[number];

/**
 * Vagas que combinaram com o usuário, com os filtros rápidos da tela.
 * Busca uma vaga a mais que o tamanho da página só para saber se existe a próxima.
 */
export async function listUserJobs(userId: string, filters: JobListFilters) {
  const conditions: SQL[] = [eq(jobMatches.userId, userId)];

  if (filters.tab === "novas") conditions.push(eq(jobMatches.status, "nova"));
  if (filters.tab === "salvas") conditions.push(eq(jobMatches.status, "salva"));
  if (filters.tab === "descartadas") conditions.push(eq(jobMatches.status, "descartada"));
  if (filters.tab === "todas") conditions.push(ne(jobMatches.status, "descartada"));
  if (filters.source) conditions.push(eq(jobs.source, filters.source));
  if (filters.modality) conditions.push(eq(jobs.modality, filters.modality));
  if (filters.level) conditions.push(eq(jobs.level, filters.level));
  if (filters.q) {
    // ilike = "contém", sem diferenciar maiúsculas. Os % são escapados para não virarem curinga.
    const term = `%${filters.q.replace(/[%_\\]/g, "\\$&")}%`;
    conditions.push(or(ilike(jobs.title, term), ilike(jobs.company, term))!);
  }

  return db
    .select({
      id: jobs.id,
      title: jobs.title,
      company: jobs.company,
      url: jobs.url,
      source: jobs.source,
      city: jobs.city,
      state: jobs.state,
      modality: jobs.modality,
      level: jobs.level,
      summary: jobs.summary,
      publishedAt: jobs.publishedAt,
      collectedAt: jobs.collectedAt,
      status: jobMatches.status,
      matchedAt: jobMatches.matchedAt,
    })
    .from(jobMatches)
    .innerJoin(jobs, eq(jobMatches.jobId, jobs.id))
    .where(and(...conditions))
    .orderBy(desc(jobMatches.matchedAt), desc(jobs.publishedAt), desc(jobs.id))
    .limit(JOBS_PAGE_SIZE + 1)
    .offset((Math.max(1, filters.page ?? 1) - 1) * JOBS_PAGE_SIZE);
}

/** Quantas vagas combinaram com o usuário hoje (horário de Brasília). */
export async function countNewToday(userId: string): Promise<number> {
  const [row] = await db
    .select({ value: count() })
    .from(jobMatches)
    .where(and(eq(jobMatches.userId, userId), gte(jobMatches.matchedAt, startOfTodayInBrazil())));
  return row?.value ?? 0;
}

/** Quantas vagas ainda estão com status "nova" (aparece como bolinha no menu). */
export async function countUnseen(userId: string): Promise<number> {
  const [row] = await db
    .select({ value: count() })
    .from(jobMatches)
    .where(and(eq(jobMatches.userId, userId), eq(jobMatches.status, "nova")));
  return row?.value ?? 0;
}

export async function setMatchStatus(userId: string, jobId: string, status: MatchStatus): Promise<void> {
  await db
    .update(jobMatches)
    .set({ status })
    .where(and(eq(jobMatches.userId, userId), eq(jobMatches.jobId, jobId)));
}

export async function getUserJob(userId: string, jobId: string) {
  const [row] = await db
    .select({ job: jobs })
    .from(jobMatches)
    .innerJoin(jobs, eq(jobMatches.jobId, jobs.id))
    .where(and(eq(jobMatches.userId, userId), eq(jobMatches.jobId, jobId)))
    .limit(1);
  return row?.job ?? null;
}
