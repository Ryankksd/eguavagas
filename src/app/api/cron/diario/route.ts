import { timingSafeEqual } from "node:crypto";
import { connection } from "next/server";
import { runDailySearch } from "@/lib/daily-search";
import { env } from "@/lib/env";

/** Até 5 minutos: a busca chama várias APIs externas. */
export const maxDuration = 300;

/** Compara segredos em tempo constante (não vaza, pelo tempo, quantos caracteres acertou). */
function isAuthorized(header: string | null): boolean {
  if (!env.CRON_SECRET) {
    // Sem segredo configurado, só liberamos em desenvolvimento.
    return env.NODE_ENV === "development";
  }
  const expected = Buffer.from(`Bearer ${env.CRON_SECRET}`);
  const received = Buffer.from(header ?? "");
  return expected.length === received.length && timingSafeEqual(expected, received);
}

/**
 * GET /api/cron/diario
 * Chamada pelo Vercel Cron (vercel.json) ou pelo GitHub Actions todo dia às 7h
 * (horário de Brasília), com o cabeçalho Authorization: Bearer CRON_SECRET.
 */
export async function GET(request: Request) {
  await connection();

  if (!isAuthorized(request.headers.get("authorization"))) {
    return Response.json({ error: "Não autorizado" }, { status: 401 });
  }

  const result = await runDailySearch();
  return Response.json(result);
}
