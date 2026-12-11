import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { buttonClass, Card, cn, inputClass } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { getFilters } from "@/lib/data/filters";
import { JOB_TABS, JOBS_PAGE_SIZE, type JobTab, listUserJobs } from "@/lib/data/jobs";
import { JOB_LEVELS, JOB_SOURCES, LEVEL_LABELS, MODALITIES, MODALITY_LABELS, SOURCE_LABELS } from "@/lib/domain";
import { JobCard } from "./job-card";

export const metadata: Metadata = { title: "Vagas" };

const TAB_LABELS: Record<JobTab, string> = {
  novas: "Novas",
  salvas: "Salvas",
  todas: "Todas",
  descartadas: "Descartadas",
};

/** Parâmetros da URL validados: valor inválido vira "sem filtro", nunca erro. */
const searchSchema = z.object({
  aba: z.enum(JOB_TABS).catch("novas"),
  fonte: z.enum(JOB_SOURCES).optional().catch(undefined),
  modalidade: z.enum(MODALITIES).optional().catch(undefined),
  nivel: z.enum(JOB_LEVELS).optional().catch(undefined),
  q: z.string().trim().max(80).optional().catch(undefined),
  filtrosSalvos: z.coerce.number().int().optional().catch(undefined),
  pagina: z.coerce.number().int().min(1).max(1000).catch(1),
});

export default async function JobsPage({ searchParams }: PageProps<"/vagas">) {
  const user = await requireUser();
  const params = searchSchema.parse(await searchParams);
  const [filters, page] = await Promise.all([
    getFilters(user.id),
    listUserJobs(user.id, {
      tab: params.aba,
      source: params.fonte,
      modality: params.modalidade,
      level: params.nivel,
      q: params.q || undefined,
      page: params.pagina,
    }),
  ]);
  const hasNext = page.length > JOBS_PAGE_SIZE;
  const jobs = page.slice(0, JOBS_PAGE_SIZE);

  /** Link para outra página da lista, mantendo aba e filtros rápidos. */
  const pageHref = (pagina: number) => {
    const query = new URLSearchParams();
    if (params.aba !== "novas") query.set("aba", params.aba);
    if (params.fonte) query.set("fonte", params.fonte);
    if (params.modalidade) query.set("modalidade", params.modalidade);
    if (params.nivel) query.set("nivel", params.nivel);
    if (params.q) query.set("q", params.q);
    if (pagina > 1) query.set("pagina", String(pagina));
    const qs = query.toString();
    return qs ? `/vagas?${qs}` : "/vagas";
  };

  const hasQuickFilters = Boolean(params.fonte || params.modalidade || params.nivel || params.q);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Vagas para você</h1>
          <p className="text-sm text-muted">Vagas que combinaram com seus filtros.</p>
        </div>
        <Link href="/filtros" className={buttonClass("secondary", "shrink-0")}>
          🎯 Filtros
        </Link>
      </div>

      {params.filtrosSalvos !== undefined && (
        <p role="status" className="rounded-xl border border-accent/40 bg-accent/10 p-3 text-sm">
          ✅ Filtros salvos!{" "}
          {params.filtrosSalvos > 0
            ? `${params.filtrosSalvos} vaga(s) dos últimos 7 dias combinam com eles.`
            : "Nenhuma vaga dos últimos 7 dias combina ainda. A próxima busca é amanhã às 7h."}
        </p>
      )}

      {!filters && (
        <Card className="flex flex-col items-start gap-3 border-brand/40">
          <p className="font-semibold">Você ainda não configurou seus filtros.</p>
          <p className="text-sm text-muted">Sem eles, não sabemos quais vagas te mostrar.</p>
          <Link href="/filtros" className={buttonClass("primary")}>
            Configurar filtros
          </Link>
        </Card>
      )}

      {/* Abas */}
      <nav aria-label="Situação das vagas" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {JOB_TABS.map((tab) => (
          <Link
            key={tab}
            href={tab === "novas" ? "/vagas" : `/vagas?aba=${tab}`}
            aria-current={params.aba === tab ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-medium",
              params.aba === tab ? "border-brand bg-brand text-brand-foreground" : "border-border bg-surface",
            )}
          >
            {TAB_LABELS[tab]}
          </Link>
        ))}
      </nav>

      {/* Filtros rápidos: formulário GET, funciona até sem JavaScript */}
      <details className="group rounded-2xl border border-border bg-surface" open={hasQuickFilters}>
        <summary className="cursor-pointer list-none p-4 text-sm font-medium">
          🔎 Filtrar lista {hasQuickFilters && <span className="text-brand">(ativo)</span>}
        </summary>
        <form className="grid gap-3 px-4 pb-4 sm:grid-cols-2 lg:grid-cols-5" action="/vagas">
          <input type="hidden" name="aba" value={params.aba} />
          <input
            name="q"
            placeholder="Cargo ou empresa"
            defaultValue={params.q}
            aria-label="Buscar por cargo ou empresa"
            className={cn(inputClass, "lg:col-span-2")}
          />
          <select name="fonte" defaultValue={params.fonte ?? ""} aria-label="Fonte" className={inputClass}>
            <option value="">Todas as fontes</option>
            {JOB_SOURCES.map((s) => (
              <option key={s} value={s}>
                {SOURCE_LABELS[s]}
              </option>
            ))}
          </select>
          <select name="modalidade" defaultValue={params.modalidade ?? ""} aria-label="Modalidade" className={inputClass}>
            <option value="">Qualquer modalidade</option>
            {MODALITIES.map((m) => (
              <option key={m} value={m}>
                {MODALITY_LABELS[m]}
              </option>
            ))}
          </select>
          <select name="nivel" defaultValue={params.nivel ?? ""} aria-label="Nível" className={inputClass}>
            <option value="">Qualquer nível</option>
            {JOB_LEVELS.filter((l) => l !== "outro").map((l) => (
              <option key={l} value={l}>
                {LEVEL_LABELS[l]}
              </option>
            ))}
          </select>
          <div className="flex gap-2 sm:col-span-2 lg:col-span-5">
            <button type="submit" className={buttonClass("primary")}>
              Aplicar
            </button>
            {hasQuickFilters && (
              <Link href={params.aba === "novas" ? "/vagas" : `/vagas?aba=${params.aba}`} className={buttonClass("ghost")}>
                Limpar
              </Link>
            )}
          </div>
        </form>
      </details>

      {jobs.length === 0 ? (
        <Card className="py-10 text-center text-muted">
          {params.aba === "novas"
            ? "Nenhuma vaga nova por aqui. A próxima busca é amanhã às 7h. 🌅"
            : "Nenhuma vaga nesta lista."}
        </Card>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {jobs.map((job) => (
            <li key={job.id}>
              <JobCard job={job} />
            </li>
          ))}
        </ul>
      )}

      {(params.pagina > 1 || hasNext) && (
        <nav aria-label="Páginas" className="flex items-center justify-between gap-3">
          {params.pagina > 1 ? (
            <Link href={pageHref(params.pagina - 1)} className={buttonClass("secondary")}>
              ← Anteriores
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-muted">Página {params.pagina}</span>
          {hasNext ? (
            <Link href={pageHref(params.pagina + 1)} className={buttonClass("secondary")}>
              Próximas →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
