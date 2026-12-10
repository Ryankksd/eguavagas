import { Badge, buttonClass, Card } from "@/components/ui";
import type { UserJob } from "@/lib/data/jobs";
import { ADZUNA_ATTRIBUTION_URL, LEVEL_LABELS, MODALITY_LABELS, SOURCE_LABELS } from "@/lib/domain";
import { formatDate } from "@/lib/format";
import { jobAction } from "./actions";
import { SubmitButton } from "@/components/submit-button";

/** Cartão de uma vaga com as ações. Cada botão é um mini formulário (funciona sem JS). */
export function JobCard({ job }: { job: UserJob }) {
  const location = job.modality === "remoto" ? null : [job.city, job.state].filter(Boolean).join(" - ");

  return (
    <Card className="flex h-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-1.5">
        {job.status === "nova" && <Badge className="border-accent bg-accent/15 font-bold text-accent">Nova</Badge>}
        {job.status === "salva" && <Badge>🔖 Salva</Badge>}
        {job.status === "candidatada" && <Badge>📨 Candidatei</Badge>}
        {job.source === "adzuna" ? (
          // Exigência dos termos da Adzuna: o nome "Adzuna" com link para o site deles.
          <a href={ADZUNA_ATTRIBUTION_URL} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
            <Badge>Vagas por Adzuna</Badge>
          </a>
        ) : (
          <Badge>{SOURCE_LABELS[job.source]}</Badge>
        )}
        {job.level !== "outro" && <Badge>{LEVEL_LABELS[job.level]}</Badge>}
        {job.modality && <Badge>{MODALITY_LABELS[job.modality]}</Badge>}
      </div>

      <div>
        <h2 className="font-semibold leading-snug">{job.title}</h2>
        <p className="text-sm text-muted">
          {job.company}
          {location ? ` · ${location}` : ""}
        </p>
      </div>

      {job.summary && <p className="line-clamp-2 text-sm text-muted">{job.summary}</p>}

      <p className="text-xs text-muted">Publicada em {formatDate(job.publishedAt ?? job.collectedAt)}</p>

      <div className="mt-auto flex flex-wrap gap-2">
        <a href={job.url} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "flex-1")}>
          Abrir vaga ↗
        </a>
        <form action={jobAction} className="contents">
          <input type="hidden" name="jobId" value={job.id} />
          {job.status === "descartada" ? (
            <SubmitButton name="action" value="restaurar" variant="secondary">
              Restaurar
            </SubmitButton>
          ) : (
            <>
              {job.status === "nova" && (
                <SubmitButton name="action" value="salvar" variant="secondary">
                  Salvar
                </SubmitButton>
              )}
              {job.status !== "candidatada" && (
                <SubmitButton name="action" value="candidatei" variant="secondary">
                  Já me candidatei
                </SubmitButton>
              )}
              <SubmitButton name="action" value="descartar" variant="ghost" aria-label={`Descartar ${job.title}`}>
                Descartar
              </SubmitButton>
            </>
          )}
        </form>
      </div>
    </Card>
  );
}
