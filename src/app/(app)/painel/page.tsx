import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass, Card } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { listApplications } from "@/lib/data/applications";
import { getFilters } from "@/lib/data/filters";
import { countNewToday, countUnseen } from "@/lib/data/jobs";
import { getLastRun } from "@/lib/data/runs";
import { APPLICATION_STAGES, STAGE_EMOJIS, STAGE_LABELS } from "@/lib/domain";
import { formatDateTime, timeAgo } from "@/lib/format";
import { computeStats } from "@/lib/stats";
import { SearchNowButton } from "./search-now-button";

export const metadata: Metadata = { title: "Painel" };

export default async function DashboardPage() {
  const user = await requireUser();
  // As consultas são independentes: rodam em paralelo.
  const [newToday, unseen, applications, lastRun, filters] = await Promise.all([
    countNewToday(user.id),
    countUnseen(user.id),
    listApplications(user.id),
    getLastRun(),
    getFilters(user.id),
  ]);
  const stats = computeStats(applications);
  const maxStage = Math.max(1, ...Object.values(stats.byStage));
  const firstName = user.name.split(" ")[0];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Olá, {firstName}! 👋</h1>
        <p className="text-sm text-muted">
          {lastRun
            ? `Última busca automática: ${timeAgo(lastRun.startedAt)} (${formatDateTime(lastRun.startedAt)}).`
            : "A primeira busca automática acontece amanhã às 7h."}
        </p>
      </div>

      {!filters && (
        <Card className="flex flex-col items-start gap-3 border-brand/50 bg-brand/5">
          <p className="font-semibold">Comece configurando seus filtros 🎯</p>
          <p className="text-sm text-muted">Diga que vagas você quer e nós buscamos toda manhã para você.</p>
          <Link href="/filtros" className={buttonClass("primary")}>
            Configurar filtros
          </Link>
        </Card>
      )}

      {/* Números principais */}
      <section aria-label="Resumo" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Vagas novas hoje" value={newToday} href="/vagas" hint={unseen > 0 ? `${unseen} ainda não vistas` : undefined} />
        <StatCard label="Candidaturas" value={stats.total} href="/candidaturas" />
        <StatCard label="Entrevistas e testes" value={stats.interviews} href="/candidaturas" />
        <StatCard label="Taxa de resposta" value={`${stats.responseRate}%`} hint={`de ${stats.applied} enviadas`} />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Funil */}
        <Card>
          <h2 className="mb-4 font-semibold">Funil de candidaturas</h2>
          <ul className="flex flex-col gap-3">
            {APPLICATION_STAGES.map((stage) => (
              <li key={stage} className="grid grid-cols-[8.5rem_1fr_2rem] items-center gap-2 text-sm">
                <span className="truncate">
                  {STAGE_EMOJIS[stage]} {STAGE_LABELS[stage]}
                </span>
                <span className="h-3 overflow-hidden rounded-full bg-foreground/5" aria-hidden>
                  <span
                    className="block h-full rounded-full bg-brand"
                    style={{ width: `${(stats.byStage[stage] / maxStage) * 100}%` }}
                  />
                </span>
                <span className="text-right font-semibold tabular-nums">{stats.byStage[stage]}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Próximos compromissos */}
        <Card>
          <h2 className="mb-4 font-semibold">Próximos compromissos</h2>
          {stats.upcoming.length === 0 ? (
            <p className="text-sm text-muted">
              Nenhum compromisso marcado. Adicione a &quot;próxima etapa&quot; nas suas candidaturas.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {stats.upcoming.map((app) => (
                <li key={app.id}>
                  <Link href={`/candidaturas/${app.id}`} className="flex flex-col py-2 hover:text-brand">
                    <span className="text-sm font-medium">
                      📅 {formatDateTime(app.nextStepAt)} · {app.nextStep ?? "Próxima etapa"}
                    </span>
                    <span className="text-sm text-muted">
                      {app.role} — {app.company}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold">Busca de vagas</h2>
          <p className="text-sm text-muted">
            Roda sozinha todo dia por volta das 7h.
            {lastRun && lastRun.finishedAt && ` Na última: ${lastRun.insertedCount} vagas novas, ${lastRun.matchedCount} combinações.`}
            {lastRun && Object.keys(lastRun.errors).length > 0 && ` Fontes com erro: ${Object.keys(lastRun.errors).join(", ")}.`}
          </p>
        </div>
        <SearchNowButton />
      </Card>
    </div>
  );
}

function StatCard({ label, value, href, hint }: { label: string; value: number | string; href?: string; hint?: string }) {
  const content = (
    <Card className="flex h-full flex-col gap-1 transition hover:border-brand">
      <span className="text-sm text-muted">{label}</span>
      <span className="text-3xl font-extrabold tabular-nums">{value}</span>
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </Card>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}
