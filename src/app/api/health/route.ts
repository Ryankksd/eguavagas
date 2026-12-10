import { sql } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/db";
import { siteConfig } from "@/config/site";

/**
 * Health check: confirma que o app está no ar e conversando com o banco.
 * Útil para monitoramento depois do deploy.
 */
export async function GET() {
  // Garante que roda a cada requisição (e nunca durante o build).
  await connection();

  try {
    await db.execute(sql`select 1`);
    return Response.json({ app: siteConfig.name, status: "ok", database: "ok" });
  } catch {
    return Response.json({ app: siteConfig.name, status: "erro", database: "indisponível" }, { status: 503 });
  }
}
