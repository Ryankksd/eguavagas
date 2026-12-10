import "server-only";
import { createDb, type DbConnection } from "./client";

/**
 * Conexão única com o banco, reaproveitada pelo app inteiro.
 *
 * Guardamos em `globalThis` porque, em desenvolvimento, o Next recarrega os
 * módulos a cada alteração; sem isso, cada recarga abriria uma conexão nova.
 */
const globalForDb = globalThis as unknown as { __db?: DbConnection };

export const db = (globalForDb.__db ??= createDb()).db;
