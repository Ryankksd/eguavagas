import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// Carrega o .env da mesma forma que o Next.js faz.
loadEnvConfig(process.cwd());

const url = process.env.DATABASE_URL;

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  // Sem DATABASE_URL, o drizzle-kit (studio) usa o banco local PGlite.
  ...(url ? { dbCredentials: { url } } : { driver: "pglite", dbCredentials: { url: process.env.PGLITE_DIR || "./.pglite" } }),
  strict: true,
  verbose: true,
});
