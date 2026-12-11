import "server-only";
import { and, eq, gte, inArray } from "drizzle-orm";
import { db } from "@/db";
import { type Job, jobMatches, jobs, userFilters } from "@/db/schema";
import { type MatchFilters, matchesFilters } from "@/lib/matching";

export const DEFAULT_FILTERS: MatchFilters = {
  // Começa aberto: qualquer área e qualquer nível. A pessoa restringe se quiser.
  keywords: [],
  excludedKeywords: [],
  levels: [],
  modalities: ["remoto", "hibrido", "presencial"],
  cities: [],
  sources: ["gupy", "github", "empresas", "adzuna"],
};

/** Filtros salvos do usuário, ou null se ele ainda não configurou. */
export async function getFilters(userId: string): Promise<MatchFilters | null> {
  const [row] = await db.select().from(userFilters).where(eq(userFilters.userId, userId)).limit(1);
  return row ?? null;
}

export async function saveFilters(userId: string, filters: MatchFilters): Promise<void> {
  const values = { ...filters, updatedAt: new Date() };
  await db
    .insert(userFilters)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: userFilters.userId, set: values });
}

/** Grava (sem duplicar) as vagas que combinam com o usuário. Retorna quantas eram novas. */
export async function insertMatches(
  rows: { userId: string; jobId: string }[],
  { alreadyNotified = false } = {},
): Promise<number> {
  if (rows.length === 0) return 0;
  let inserted = 0;
  // Em lotes, para não montar um INSERT gigante.
  for (let i = 0; i < rows.length; i += 500) {
    const result = await db
      .insert(jobMatches)
      .values(rows.slice(i, i + 500).map((row) => ({ ...row, notifiedAt: alreadyNotified ? new Date() : null })))
      .onConflictDoNothing()
      .returning({ jobId: jobMatches.jobId });
    inserted += result.length;
  }
  return inserted;
}

/**
 * Cruza as vagas coletadas nos últimos `days` dias com os filtros do usuário.
 * Usado ao salvar os filtros, para ele não precisar esperar a busca do dia seguinte.
 * Retorna quantas vagas desse período combinam.
 */
export async function backfillMatches(userId: string, filters: MatchFilters, days = 7): Promise<number> {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const recent: Job[] = await db.select().from(jobs).where(gte(jobs.collectedAt, since));
  const rows = recent.filter((job) => matchesFilters(job, filters)).map((job) => ({ userId, jobId: job.id }));
  // Marcadas como já avisadas: o usuário está vendo agora, não precisa de e-mail amanhã.
  await insertMatches(rows, { alreadyNotified: true });
  return rows.length; // quantas vagas dos últimos dias combinam (novas ou já vistas)
}

/**
 * Tira da lista as vagas "novas" que deixaram de combinar com os filtros.
 * Só mexe nas que a pessoa ainda não tocou: salvas, candidatadas e
 * descartadas ficam como estão. Retorna quantas saíram.
 */
export async function pruneMatches(userId: string, filters: MatchFilters): Promise<number> {
  const current = await db
    .select({ job: jobs })
    .from(jobMatches)
    .innerJoin(jobs, eq(jobMatches.jobId, jobs.id))
    .where(and(eq(jobMatches.userId, userId), eq(jobMatches.status, "nova")));

  const stale = current.filter(({ job }) => !matchesFilters(job, filters)).map(({ job }) => job.id);
  for (let i = 0; i < stale.length; i += 500) {
    await db
      .delete(jobMatches)
      .where(
        and(
          eq(jobMatches.userId, userId),
          eq(jobMatches.status, "nova"),
          inArray(jobMatches.jobId, stale.slice(i, i + 500)),
        ),
      );
  }
  return stale.length;
}
