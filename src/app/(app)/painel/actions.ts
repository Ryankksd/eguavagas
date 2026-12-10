"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { runDailySearch } from "@/lib/daily-search";
import { getLastRun } from "@/lib/data/runs";

/** Intervalo mínimo entre buscas manuais, para não abusar das APIs das fontes. */
const MIN_INTERVAL_MS = 30 * 60 * 1000;

export type SearchNowState = { message?: string };

/**
 * "Buscar agora": roda a mesma busca da manhã sob demanda.
 * Útil logo após o cadastro ou para demonstrar o app.
 */
export async function searchNowAction(): Promise<SearchNowState> {
  await requireUser();

  const last = await getLastRun();
  if (last && Date.now() - last.startedAt.getTime() < MIN_INTERVAL_MS) {
    const minutes = Math.ceil((MIN_INTERVAL_MS - (Date.now() - last.startedAt.getTime())) / 60000);
    return { message: `A última busca foi há pouco. Tente de novo em ${minutes} min.` };
  }

  const result = await runDailySearch();
  revalidatePath("/", "layout");

  const failed = Object.keys(result.errors);
  return {
    message:
      `Busca concluída: ${result.fetched} vagas lidas, ${result.inserted} novas, ${result.matched} combinaram com alguém.` +
      (failed.length ? ` Fontes com erro: ${failed.join(", ")}.` : ""),
  };
}
