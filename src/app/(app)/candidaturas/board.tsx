"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { cn } from "@/components/ui";
import { APPLICATION_STAGES, type ApplicationStage, STAGE_EMOJIS, STAGE_LABELS } from "@/lib/domain";
import { formatDateTime } from "@/lib/format";
import { moveStageAction } from "./actions";

export type BoardItem = {
  id: string;
  company: string;
  role: string;
  stage: ApplicationStage;
  nextStep: string | null;
  nextStepAt: Date | null;
};

/**
 * Quadro Kanban.
 * - Celular: abas por etapa + seletor "Mover para" (arrastar é ruim no toque).
 * - Computador: colunas lado a lado com arrastar e soltar (e o seletor também).
 *
 * `useOptimistic` move o cartão NA HORA na tela; se o servidor falhar, o React
 * desfaz sozinho quando a página recarrega os dados reais.
 */
export function Board({ applications }: { applications: BoardItem[] }) {
  const [items, moveOptimistic] = useOptimistic(applications, (state, move: { id: string; stage: ApplicationStage }) =>
    state.map((item) => (item.id === move.id ? { ...item, stage: move.stage } : item)),
  );
  const [, startTransition] = useTransition();
  const [mobileStage, setMobileStage] = useState<ApplicationStage>("candidatei");
  const [dragOver, setDragOver] = useState<ApplicationStage | null>(null);

  function move(id: string, stage: ApplicationStage) {
    startTransition(async () => {
      moveOptimistic({ id, stage });
      await moveStageAction(id, stage);
    });
  }

  const byStage = (stage: ApplicationStage) => items.filter((i) => i.stage === stage);

  return (
    <>
      {/* ---------- Celular ---------- */}
      <div className="md:hidden">
        <div role="tablist" aria-label="Etapas" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
          {APPLICATION_STAGES.map((stage) => (
            <button
              key={stage}
              role="tab"
              type="button"
              aria-selected={mobileStage === stage}
              onClick={() => setMobileStage(stage)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-2 text-sm font-medium",
                mobileStage === stage ? "border-brand bg-brand text-brand-foreground" : "border-border bg-surface",
              )}
            >
              {STAGE_EMOJIS[stage]} {STAGE_LABELS[stage]} <span className="opacity-70">{byStage(stage).length}</span>
            </button>
          ))}
        </div>
        <ul role="tabpanel" aria-label={STAGE_LABELS[mobileStage]} className="flex flex-col gap-3">
          {byStage(mobileStage).length === 0 && (
            <li className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted">
              Nada em &quot;{STAGE_LABELS[mobileStage]}&quot;.
            </li>
          )}
          {byStage(mobileStage).map((item) => (
            <li key={item.id}>
              <BoardCard item={item} onMove={move} />
            </li>
          ))}
        </ul>
      </div>

      {/* ---------- Computador ---------- */}
      <div className="hidden gap-3 overflow-x-auto pb-4 md:grid md:grid-cols-[repeat(6,minmax(220px,1fr))]">
        {APPLICATION_STAGES.map((stage) => (
          <section
            key={stage}
            aria-label={STAGE_LABELS[stage]}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(stage);
            }}
            onDragLeave={() => setDragOver(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(null);
              const id = e.dataTransfer.getData("text/plain");
              if (id) move(id, stage);
            }}
            className={cn(
              "flex min-h-64 flex-col gap-2 rounded-2xl border border-border bg-foreground/[0.03] p-2 transition",
              dragOver === stage && "border-brand bg-brand/10",
            )}
          >
            <h2 className="flex items-center justify-between px-2 py-1 text-sm font-semibold">
              <span>
                {STAGE_EMOJIS[stage]} {STAGE_LABELS[stage]}
              </span>
              <span className="text-muted">{byStage(stage).length}</span>
            </h2>
            {byStage(stage).map((item) => (
              <div
                key={item.id}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/plain", item.id)}
                className="cursor-grab active:cursor-grabbing"
              >
                <BoardCard item={item} onMove={move} />
              </div>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}

/** Cartão de uma candidatura. O seletor permite mudar a etapa sem arrastar (teclado e celular). */
function BoardCard({ item, onMove }: { item: BoardItem; onMove: (id: string, stage: ApplicationStage) => void }) {
  return (
    <article className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3 shadow-sm">
      <Link href={`/candidaturas/${item.id}`} className="group">
        <h3 className="font-semibold leading-snug group-hover:text-brand">{item.role}</h3>
        <p className="text-sm text-muted">{item.company}</p>
      </Link>
      {item.nextStepAt && item.stage !== "nao_rolou" && (
        <p className="text-xs text-muted">
          📅 {item.nextStep ?? "Próxima etapa"}: {formatDateTime(item.nextStepAt)}
        </p>
      )}
      <label className="flex items-center gap-2 text-xs text-muted">
        <span className="shrink-0">Mover para</span>
        <select
          value={item.stage}
          onChange={(e) => onMove(item.id, e.target.value as ApplicationStage)}
          aria-label={`Mudar etapa de ${item.role}`}
          className="min-h-9 w-full rounded-lg border border-border bg-surface px-2 text-sm text-foreground"
        >
          {APPLICATION_STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {STAGE_LABELS[stage]}
            </option>
          ))}
        </select>
      </label>
    </article>
  );
}
