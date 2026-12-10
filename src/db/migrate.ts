/**
 * Aplica as migrações SQL da pasta /drizzle no banco configurado.
 * Uso: `npm run db:migrate` (localmente e no deploy).
 */
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  // Import dinâmico: o .env precisa estar carregado antes de validar o env.
  const { createDb } = await import("./client");
  const { db, kind, close } = createDb();

  if (kind === "pglite") {
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    // @ts-expect-error -- `db` é PGlite em tempo de execução (ver client.ts).
    await migrate(db, { migrationsFolder: "./drizzle" });
  } else {
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    await migrate(db, { migrationsFolder: "./drizzle" });
  }

  console.log(`✅ Migrações aplicadas (${kind}).`);
  await close();
}

main().catch((error) => {
  console.error("❌ Falha nas migrações:", error);
  process.exit(1);
});
