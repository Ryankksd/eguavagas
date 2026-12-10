import "server-only";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { cronRuns } from "@/db/schema";

/** Última execução da busca automática (para o painel mostrar "última busca"). */
export async function getLastRun() {
  const [run] = await db.select().from(cronRuns).orderBy(desc(cronRuns.startedAt)).limit(1);
  return run ?? null;
}
