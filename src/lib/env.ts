import { z } from "zod";

/**
 * Variáveis de ambiente validadas com Zod.
 *
 * Se algo estiver no formato errado, o app falha logo ao iniciar com uma
 * mensagem clara, em vez de quebrar lá na frente com um erro confuso.
 * Variáveis opcionais deixam o recurso desligado quando não existem.
 */
const envSchema = z.object({
  /**
   * Postgres (Neon em produção, Docker local se quiser).
   * Vazio = banco local embutido (PGlite), sem instalar nada.
   */
  DATABASE_URL: z
    .string()
    .trim()
    .optional()
    .transform((v) => v || undefined)
    .pipe(z.url({ protocol: /^postgres(ql)?$/ }).optional()),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export const env = envSchema.parse(process.env);
