import { z } from "zod";

/**
 * Variáveis de ambiente validadas com Zod.
 *
 * Se algo estiver no formato errado, o app falha logo ao iniciar com uma
 * mensagem clara, em vez de quebrar lá na frente com um erro confuso.
 * Variáveis opcionais deixam o recurso desligado quando não existem.
 */

/** Texto opcional: string vazia vira undefined (o .env costuma ter `CHAVE=`). */
const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((v) => v || undefined);

const booleanFlag = z
  .enum(["true", "false", "1", "0", ""])
  .optional()
  .transform((v) => v === "true" || v === "1");

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  /**
   * Postgres (Neon em produção, Docker local se quiser).
   * Vazio = banco local embutido (PGlite), sem instalar nada.
   */
  DATABASE_URL: optionalString.pipe(z.url({ protocol: /^postgres(ql)?$/ }).optional()),

  /** Segredo exigido pela rota da busca diária (Authorization: Bearer ...). */
  CRON_SECRET: optionalString,

  /** Token do GitHub (opcional): aumenta o limite da API de 60 para 5.000 req/hora. */
  GITHUB_TOKEN: optionalString,
  /** A Remotive proíbe exibir vagas atrás de cadastro; por isso vem desligada. */
  REMOTIVE_ENABLED: booleanFlag,

  /** Adzuna (opcional): chave grátis em developer.adzuna.com. Sem ela, a fonte fica desligada. */
  ADZUNA_APP_ID: optionalString,
  ADZUNA_APP_KEY: optionalString,

  /** E-mail (Resend). Sem a chave, o resumo por e-mail fica desligado. */
  RESEND_API_KEY: optionalString,
  EMAIL_FROM: optionalString,

  /** Push (Web Push com chaves VAPID). Sem as chaves, o push fica desligado. */
  NEXT_PUBLIC_VAPID_PUBLIC_KEY: optionalString,
  VAPID_PRIVATE_KEY: optionalString,
  VAPID_SUBJECT: optionalString,
});

export const env = envSchema.parse(process.env);

/** Quais recursos opcionais estão ligados (mostrado nas configurações). */
export const features = {
  email: Boolean(env.RESEND_API_KEY && env.EMAIL_FROM),
  push: Boolean(env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY),
  remotive: env.REMOTIVE_ENABLED,
  adzuna: Boolean(env.ADZUNA_APP_ID && env.ADZUNA_APP_KEY),
};
