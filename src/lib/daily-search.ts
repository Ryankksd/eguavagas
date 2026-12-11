import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { type Job, type JobSource, cronRuns, jobs, userFilters } from "@/db/schema";
import { insertMatches, pruneMatches } from "@/lib/data/filters";
import { matchesFilters } from "@/lib/matching";
import { sendDailyDigests } from "@/lib/notifications/digest";
import { type NormalizedJob, enabledSources } from "@/lib/sources";

export type DailySearchResult = {
  runId: string;
  fetched: number;
  inserted: number;
  matched: number;
  usersNotified: number;
  errors: Partial<Record<JobSource, string>>;
};

/**
 * A busca automática diária, em 5 passos:
 *  1. busca vagas em todas as fontes (uma fonte falhar não para as outras);
 *  2. salva no banco sem duplicar (fonte + id externo);
 *  3. cruza as vagas NOVAS com os filtros de cada usuário;
 *  4. envia o resumo por e-mail e push;
 *  5. registra a execução (contagens e erros) na tabela cron_runs.
 */
export async function runDailySearch(): Promise<DailySearchResult> {
  const [run] = await db.insert(cronRuns).values({}).returning({ id: cronRuns.id });
  const errors: Partial<Record<JobSource, string>> = {};

  // Filtros de todos os usuários (quem ainda não configurou não recebe nada).
  const allFilters = await db.select().from(userFilters);
  const terms = [...new Set(allFilters.flatMap((f) => f.keywords))];

  // 1. Busca em paralelo; Promise.allSettled não "explode" se uma fonte falhar.
  const sources = enabledSources();
  const results = await Promise.allSettled(sources.map((source) => source.fetchJobs({ terms })));
  const fetchedJobs: NormalizedJob[] = [];
  results.forEach((result, i) => {
    if (result.status === "fulfilled") fetchedJobs.push(...result.value);
    else errors[sources[i].id] = String((result.reason as Error)?.message ?? result.reason).slice(0, 300);
  });

  // 2. Salva sem duplicar: o índice único (source, external_id) faz o banco ignorar repetidas.
  //    O `returning` devolve só as que realmente entraram, ou seja, as vagas novas.
  const newJobs: Job[] = [];
  for (let i = 0; i < fetchedJobs.length; i += 500) {
    const inserted = await db
      .insert(jobs)
      .values(fetchedJobs.slice(i, i + 500))
      .onConflictDoNothing({ target: [jobs.source, jobs.externalId] })
      .returning();
    newJobs.push(...inserted);
  }

  // 3. Cruza vagas novas x filtros de cada usuário.
  const matchRows = allFilters.flatMap((filters) =>
    newJobs.filter((job) => matchesFilters(job, filters)).map((job) => ({ userId: filters.userId, jobId: job.id })),
  );
  const matched = await insertMatches(matchRows);

  // Garante que a lista "Novas" de cada pessoa só tenha vagas dos filtros atuais
  // (e que ninguém seja avisado de vaga que não combina mais).
  for (const filters of allFilters) await pruneMatches(filters.userId, filters);

  // 4. Notificações (também avisa vagas de dias anteriores que ainda não tinham sido avisadas).
  const digest = await sendDailyDigests();
  if (digest.errors.length > 0) {
    console.error("Erros ao notificar:", digest.errors);
  }

  // 5. Registro da execução.
  await db
    .update(cronRuns)
    .set({
      finishedAt: new Date(),
      fetchedCount: fetchedJobs.length,
      insertedCount: newJobs.length,
      matchedCount: matched,
      errors,
    })
    .where(eq(cronRuns.id, run.id));

  return {
    runId: run.id,
    fetched: fetchedJobs.length,
    inserted: newJobs.length,
    matched,
    usersNotified: digest.usersNotified,
    errors,
  };
}
