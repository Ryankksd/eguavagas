/**
 * Valores fixos do domínio (fontes, níveis, modalidades, etapas).
 * Ficam aqui, sem depender do Drizzle, para poderem ser usados também em
 * componentes do navegador sem levar o código do banco junto.
 */

export const JOB_SOURCES = ["gupy", "github", "empresas", "adzuna", "remotive"] as const;
export const JOB_LEVELS = ["estagio", "trainee", "junior", "pleno", "senior", "especialista", "outro"] as const;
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

export type JobSource = (typeof JOB_SOURCES)[number];
export type JobLevel = (typeof JOB_LEVELS)[number];
export type Modality = (typeof MODALITIES)[number];
export type ApplicationStage = (typeof APPLICATION_STAGES)[number];
export type MatchStatus = (typeof MATCH_STATUSES)[number];

export const SOURCE_LABELS: Record<JobSource, string> = {
  gupy: "Gupy",
  github: "GitHub",
  empresas: "Site da empresa",
  adzuna: "Adzuna",
  remotive: "Remotive",
};

/** Os termos da Adzuna exigem o nome "Adzuna" com link para o site deles em cada vaga. */
export const ADZUNA_ATTRIBUTION_URL = "https://www.adzuna.com.br";

export const LEVEL_LABELS: Record<JobLevel, string> = {
  estagio: "Estágio",
  trainee: "Trainee",
  junior: "Júnior",
  pleno: "Pleno",
  senior: "Sênior",
  especialista: "Especialista / Gestão",
  outro: "Não informado",
};

export const MODALITY_LABELS: Record<Modality, string> = {
  remoto: "Remoto",
  hibrido: "Híbrido",
  presencial: "Presencial",
};

export const STAGE_LABELS: Record<ApplicationStage, string> = {
  salva: "Salvas",
  candidatei: "Candidatei",
  entrevista: "Entrevista",
  teste_tecnico: "Teste técnico",
  aprovado: "Aprovado",
  nao_rolou: "Não rolou",
};

export const STAGE_EMOJIS: Record<ApplicationStage, string> = {
  salva: "🔖",
  candidatei: "📨",
  entrevista: "🗣️",
  teste_tecnico: "💻",
  aprovado: "🎉",
  nao_rolou: "🌧️",
};
