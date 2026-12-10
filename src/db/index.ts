import "server-only";
import { createDb, type Database, type DbConnection } from "./client";

/**
 * Conexão única com o banco, reaproveitada pelo app inteiro.
 *
 * - Guardada em `globalThis` porque, em desenvolvimento, o Next recarrega os
 *   módulos a cada alteração; sem isso, cada recarga abriria uma conexão nova.
 * - Criada só na PRIMEIRA consulta (preguiçosa). Assim o `next build`, que
 *   importa os arquivos mas não consulta o banco, não abre conexões à toa.
 */
const globalForDb = globalThis as unknown as { __db?: DbConnection };

function getDb(): Database {
  globalForDb.__db ??= createDb();
  return globalForDb.__db.db;
}

export const db: Database = new Proxy({} as Database, {
  get(_target, property) {
    const real = getDb();
    const value = Reflect.get(real, property, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
