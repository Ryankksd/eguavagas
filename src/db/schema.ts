/**
 * Esquema do banco (Drizzle ORM).
 *
 * As tabelas são escritas em TypeScript; o `drizzle-kit generate` compara este
 * arquivo com o estado anterior e gera uma migração SQL versionada em /drizzle.
 */
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Enums: valores fixos validados pelo próprio Postgres
// ---------------------------------------------------------------------------

export const JOB_SOURCES = ["gupy", "github", "remotive"] as const;
export const JOB_LEVELS = ["estagio", "junior", "trainee", "outro"] as const;
export const MODALITIES = ["remoto", "hibrido", "presencial"] as const;
export const APPLICATION_STAGES = [
  "salva",
  "candidatei",
  "entrevista",
  "teste_tecnico",
  "aprovado",
  "nao_rolou",
] as const;
export const MATCH_STATUSES = ["nova", "salva", "candidatada", "descartada"] as const;

export const jobSourceEnum = pgEnum("job_source", JOB_SOURCES);
export const jobLevelEnum = pgEnum("job_level", JOB_LEVELS);
export const modalityEnum = pgEnum("modality", MODALITIES);
export const applicationStageEnum = pgEnum("application_stage", APPLICATION_STAGES);
export const matchStatusEnum = pgEnum("match_status", MATCH_STATUSES);

export type JobSource = (typeof JOB_SOURCES)[number];
export type JobLevel = (typeof JOB_LEVELS)[number];
export type Modality = (typeof MODALITIES)[number];
export type ApplicationStage = (typeof APPLICATION_STAGES)[number];
export type MatchStatus = (typeof MATCH_STATUSES)[number];

/** Colunas de data padrão. `withTimezone` evita confusão de fuso (Brasília x UTC). */
const createdAt = timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

// ---------------------------------------------------------------------------
// Contas
// ---------------------------------------------------------------------------

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  /** Sempre salvo em minúsculas, para o login não depender de maiúsculas. */
  email: text("email").notNull().unique(),
  /** Hash bcrypt: a senha em si nunca é salva. */
  passwordHash: text("password_hash").notNull(),
  /** O usuário pode desligar o resumo diário por e-mail. */
  emailDigestEnabled: boolean("email_digest_enabled").notNull().default(true),
  createdAt,
});

/**
 * Sessões de login. O cookie guarda um token aleatório; aqui fica só o hash
 * SHA-256 dele. Se o banco vazar, ninguém consegue usar as sessões.
 */
export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(), // hash do token
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt,
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

// ---------------------------------------------------------------------------
// Filtros de busca (1 por usuário)
// ---------------------------------------------------------------------------

export const userFilters = pgTable("user_filters", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  keywords: text("keywords").array().notNull().default([]),
  excludedKeywords: text("excluded_keywords").array().notNull().default([]),
  levels: jobLevelEnum("levels").array().notNull().default([]),
  modalities: modalityEnum("modalities").array().notNull().default([]),
  /** Cidades aceitas para vagas presenciais/híbridas. Remotas passam sempre. */
  cities: text("cities").array().notNull().default([]),
  sources: jobSourceEnum("sources").array().notNull().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// Vagas coletadas (compartilhadas entre todos os usuários)
// ---------------------------------------------------------------------------

export const jobs = pgTable(
  "jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    source: jobSourceEnum("source").notNull(),
    /** Id da vaga na fonte original. Junto com `source`, impede duplicatas. */
    externalId: text("external_id").notNull(),
    title: text("title").notNull(),
    company: text("company").notNull(),
    url: text("url").notNull(),
    city: text("city"),
    state: text("state"),
    modality: modalityEnum("modality"),
    level: jobLevelEnum("level").notNull().default("outro"),
    /** Trecho curto da descrição (sem HTML), usado no filtro por palavra-chave. */
    summary: text("summary").notNull().default(""),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    collectedAt: timestamp("collected_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("jobs_source_external_id_uq").on(t.source, t.externalId),
    index("jobs_collected_at_idx").on(t.collectedAt),
  ],
);

/**
 * Liga vaga ↔ usuário quando a vaga combina com os filtros dele.
 * É daqui que saem a aba "Novas hoje", o resumo por e-mail e o push.
 */
export const jobMatches = pgTable(
  "job_matches",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    status: matchStatusEnum("status").notNull().default("nova"),
    matchedAt: timestamp("matched_at", { withTimezone: true }).notNull().defaultNow(),
    /** Quando foi incluída num resumo (e-mail/push), para não avisar duas vezes. */
    notifiedAt: timestamp("notified_at", { withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.jobId] }),
    index("job_matches_user_status_idx").on(t.userId, t.status),
  ],
);

// ---------------------------------------------------------------------------
// Candidaturas (quadro Kanban)
// ---------------------------------------------------------------------------

export const applications = pgTable(
  "applications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** Opcional: candidaturas manuais (vaga achada em outro lugar) não têm vaga ligada. */
    jobId: uuid("job_id").references(() => jobs.id, { onDelete: "set null" }),
    company: text("company").notNull(),
    role: text("role").notNull(),
    url: text("url"),
    salary: text("salary"),
    recruiterContact: text("recruiter_contact"),
    stage: applicationStageEnum("stage").notNull().default("salva"),
    nextStep: text("next_step"),
    nextStepAt: timestamp("next_step_at", { withTimezone: true }),
    notes: text("notes").notNull().default(""),
    createdAt,
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("applications_user_stage_idx").on(t.userId, t.stage)],
);

/** Linha do tempo: cada mudança de etapa de uma candidatura vira um evento. */
export const applicationEvents = pgTable(
  "application_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    applicationId: uuid("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    /** Nulo no primeiro evento (criação da candidatura). */
    fromStage: applicationStageEnum("from_stage"),
    toStage: applicationStageEnum("to_stage").notNull(),
    createdAt,
  },
  (t) => [index("application_events_app_idx").on(t.applicationId)],
);

// ---------------------------------------------------------------------------
// Notificações push
// ---------------------------------------------------------------------------

/** Cada navegador/celular em que o usuário ativou as notificações. */
export const pushSubscriptions = pgTable("push_subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  endpoint: text("endpoint").notNull().unique(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  createdAt,
});

// ---------------------------------------------------------------------------
// Histórico da busca automática diária
// ---------------------------------------------------------------------------

export const cronRuns = pgTable("cron_runs", {
  id: uuid("id").primaryKey().defaultRandom(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  fetchedCount: integer("fetched_count").notNull().default(0),
  insertedCount: integer("inserted_count").notNull().default(0),
  matchedCount: integer("matched_count").notNull().default(0),
  /** Erros por fonte, ex.: { "gupy": "timeout" }. Vazio quando tudo deu certo. */
  errors: jsonb("errors").$type<Partial<Record<JobSource, string>>>().notNull().default({}),
});

// ---------------------------------------------------------------------------
// Tipos inferidos (usados no resto do app)
// ---------------------------------------------------------------------------

export type User = typeof users.$inferSelect;
export type Job = typeof jobs.$inferSelect;
export type NewJob = typeof jobs.$inferInsert;
export type UserFilters = typeof userFilters.$inferSelect;
export type JobMatch = typeof jobMatches.$inferSelect;
export type Application = typeof applications.$inferSelect;
export type ApplicationEvent = typeof applicationEvents.$inferSelect;
export type CronRun = typeof cronRuns.$inferSelect;
