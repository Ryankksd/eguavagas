/**
 * Cria a conexão com o banco.
 *
 * - Com DATABASE_URL: Postgres "de verdade" (Neon em produção ou Docker local),
 *   usando o driver postgres.js.
 * - Sem DATABASE_URL: PGlite, um Postgres completo compilado para WebAssembly que
 *   roda dentro do próprio Node e salva os dados na pasta `.pglite/`.
 *   Assim qualquer pessoa roda o projeto sem instalar banco nenhum.
 *
 * Os dois falam o mesmo SQL do Postgres, então o resto do código não sabe
 * (nem precisa saber) qual dos dois está sendo usado.
 *
 * Este arquivo não importa "server-only" porque também é usado pelos scripts
 * de migração e seed, que rodam fora do Next.js.
 */
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePostgres, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "@/lib/env";
import * as schema from "./schema";

/** Pasta do banco local. Os testes E2E usam outra pasta para não mexer nos seus dados. */
export const LOCAL_DB_DIR = process.env.PGLITE_DIR || ".pglite";

export type Database = PostgresJsDatabase<typeof schema>;

export interface DbConnection {
  db: Database;
  kind: "postgres" | "pglite";
  close: () => Promise<void>;
}

export function createDb(url = env.DATABASE_URL): DbConnection {
  if (url) {
    // prepare: false é necessário com o pooler do Neon (PgBouncer em modo transação).
    const client = postgres(url, { prepare: false, max: env.NODE_ENV === "production" ? 1 : 5 });
    return { db: drizzlePostgres(client, { schema }), kind: "postgres", close: () => client.end() };
  }

  const client = new PGlite(LOCAL_DB_DIR);
  // As duas versões do Drizzle têm a mesma API de consultas; a única diferença
  // é o tipo de retorno de `db.execute(sql)` cru, que não usamos.
  const db = drizzlePglite(client, { schema }) as unknown as Database;
  return { db, kind: "pglite", close: () => client.close() };
}
