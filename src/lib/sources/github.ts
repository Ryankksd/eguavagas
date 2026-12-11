import type { JobLevel, Modality } from "@/lib/domain";
import { env } from "@/lib/env";
import { normalizeText, stripMarkdown, truncate } from "@/lib/text";
import { detectLevel, detectModality } from "./detect";
import { fetchJson } from "./http";
import { type JobSourceAdapter, type NormalizedJob, SUMMARY_MAX_LENGTH } from "./types";

/**
 * Repositórios de vagas da comunidade brasileira no GitHub.
 * Cada vaga é uma issue; as labels dizem nível e modalidade.
 */
export const GITHUB_REPOS = [
  // Conferidos em 10/12/2026: existem, estão ativos e têm vagas abertas.
  "frontendbr/vagas",
  "backend-br/vagas",
  "react-brasil/vagas",
  "qa-brasil/vagas",
  "soujava/vagas-java",
  "phpdevbr/vagas",
  "datascience-br/vagas",
  "androiddevbr/vagas",
  "CocoaHeadsBrasil/vagas",
  "flutterbr/vagas",
  "dotnetdevbr/vagas",
  "vuejs-br/vagas",
  "uxbrasil/vagas",
];
const DAYS_BACK = 7;

export type GithubIssue = {
  number: number;
  title: string;
  html_url: string;
  created_at: string;
  body?: string | null;
  labels: { name: string }[];
  /** Presente quando o item é um pull request (a API de issues também devolve PRs). */
  pull_request?: unknown;
};

const LABEL_TO_LEVEL: Record<string, JobLevel> = {
  estagio: "estagio",
  estagiario: "estagio",
  junior: "junior",
  trainee: "trainee",
  pleno: "pleno",
  senior: "senior",
  especialista: "especialista",
};

const LABEL_TO_MODALITY: Record<string, Modality> = {
  remoto: "remoto",
  hibrido: "hibrido",
  presencial: "presencial",
  alocado: "presencial",
};

/** "[Valinhos/SP] Dev na Empresa" -> local "Valinhos/SP", resto "Dev na Empresa". */
function splitLocation(title: string): { location: string | null; rest: string } {
  const match = title.match(/^\s*\[([^\]]+)\]\s*(.*)$/);
  return match ? { location: match[1].trim(), rest: match[2].trim() } : { location: null, rest: title.trim() };
}

/** Converte o texto entre colchetes em cidade/estado, ignorando "Remoto", "Híbrido" etc. */
export function parseLocation(location: string | null): { city: string | null; state: string | null } {
  if (!location) return { city: null, state: null };
  const parts = location
    .split(/\s*[-,/|]\s*/)
    .map((p) => p.trim())
    .filter((p) => p && !/^(remoto|remote|hibrido|presencial|brasil|brazil)$/.test(normalizeText(p)));
  if (parts.length === 0) return { city: null, state: null };
  const [city, maybeState] = parts;
  const state = maybeState && /^[A-Za-z]{2}$/.test(maybeState) ? maybeState.toUpperCase() : null;
  return { city, state };
}

/** "Desenvolvedor Júnior na Empresa X" -> "Empresa X". Formato padrão dos repositórios. */
export function parseCompany(text: string): string | null {
  // O ".*" guloso pega o ÚLTIMO " na "/" no " do título (o primeiro pode ser parte do cargo).
  const match = text.match(/^.*\s(?:na|no|at|@)\s+([^[\]]+?)\s*$/i);
  return match ? match[1].trim() : null;
}

export function normalizeGithubIssues(issues: GithubIssue[], repo: string): NormalizedJob[] {
  return issues
    .filter((issue) => !issue.pull_request)
    .map((issue) => {
      const labels = issue.labels.map((l) => normalizeText(l.name));
      const { location, rest } = splitLocation(issue.title);
      const { city, state } = parseLocation(location);

      const labelLevel = labels.map((l) => LABEL_TO_LEVEL[l]).find(Boolean);
      const labelModality = labels.map((l) => LABEL_TO_MODALITY[l]).find(Boolean);

      return {
        source: "github" as const,
        externalId: `${repo}#${issue.number}`,
        title: rest,
        company: parseCompany(rest) ?? repo.split("/")[0],
        url: issue.html_url,
        city,
        state,
        modality: labelModality ?? detectModality(location, issue.title),
        level: labelLevel ?? detectLevel(issue.title),
        summary: truncate(stripMarkdown(issue.body ?? ""), SUMMARY_MAX_LENGTH),
        publishedAt: new Date(issue.created_at),
      };
    });
}

export const githubSource: JobSourceAdapter = {
  id: "github",
  label: "GitHub (comunidade)",
  async fetchJobs() {
    const since = new Date(Date.now() - DAYS_BACK * 24 * 60 * 60 * 1000).toISOString();
    const headers: Record<string, string> = { "X-GitHub-Api-Version": "2022-11-28" };
    if (env.GITHUB_TOKEN) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;

    // Os repositórios são independentes: buscamos em paralelo e ignoramos os que falharem.
    const results = await Promise.allSettled(
      GITHUB_REPOS.map(async (repo) => {
        const params = new URLSearchParams({ state: "open", per_page: "100", since, sort: "created" });
        const issues = await fetchJson<GithubIssue[]>(`https://api.github.com/repos/${repo}/issues?${params}`, headers);
        return normalizeGithubIssues(issues, repo);
      }),
    );

    const jobs = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
    if (jobs.length === 0) {
      const firstError = results.find((r) => r.status === "rejected");
      if (firstError) throw firstError.reason;
    }
    return jobs;
  },
};
