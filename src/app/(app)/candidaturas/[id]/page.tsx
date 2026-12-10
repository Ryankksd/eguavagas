import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { SubmitButton } from "@/components/submit-button";
import { Badge, Card } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { getApplication } from "@/lib/data/applications";
import { STAGE_EMOJIS, STAGE_LABELS } from "@/lib/domain";
import { formatDateTime } from "@/lib/format";
import { deleteApplicationAction, updateApplicationAction } from "../actions";
import { ApplicationForm } from "../application-form";
import { StageSelect } from "./stage-select";

export const metadata: Metadata = { title: "Candidatura" };

export default async function ApplicationPage({ params }: PageProps<"/candidaturas/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const application = await getApplication(user.id, id);
  if (!application) notFound();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <Link href="/candidaturas" className="text-sm text-muted hover:text-foreground">
        ← Voltar ao quadro
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge>
            {STAGE_EMOJIS[application.stage]} {STAGE_LABELS[application.stage]}
          </Badge>
          <h1 className="mt-2 text-2xl font-bold">{application.role}</h1>
          <p className="text-muted">{application.company}</p>
          {application.url && (
            <a href={application.url} target="_blank" rel="noopener noreferrer" className="text-sm text-brand hover:underline">
              Abrir vaga original ↗
            </a>
          )}
        </div>
        <StageSelect id={application.id} stage={application.stage} />
      </div>

      <ApplicationForm
        action={updateApplicationAction.bind(null, application.id)}
        initial={application}
        submitLabel="Salvar alterações"
      />

      <Card>
        <h2 className="mb-3 font-semibold">Linha do tempo</h2>
        <ol className="relative ml-2 border-l border-border">
          {application.events.map((event) => (
            <li key={event.id} className="mb-4 ml-4 last:mb-0">
              <span className="absolute -left-1.5 mt-1.5 size-3 rounded-full border-2 border-surface bg-brand" />
              <p className="text-sm font-medium">
                {event.fromStage
                  ? `${STAGE_LABELS[event.fromStage]} → ${STAGE_LABELS[event.toStage]}`
                  : `Criada em "${STAGE_LABELS[event.toStage]}"`}
              </p>
              <time className="text-xs text-muted" dateTime={event.createdAt.toISOString()}>
                {formatDateTime(event.createdAt)}
              </time>
            </li>
          ))}
        </ol>
      </Card>

      <form action={deleteApplicationAction.bind(null, application.id)} className="self-start">
        <SubmitButton variant="danger">Excluir candidatura</SubmitButton>
      </form>
    </div>
  );
}
