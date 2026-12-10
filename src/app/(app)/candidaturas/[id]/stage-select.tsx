"use client";

import { useTransition } from "react";
import { inputClass } from "@/components/ui";
import { APPLICATION_STAGES, type ApplicationStage, STAGE_LABELS } from "@/lib/domain";
import { moveStageAction } from "../actions";

/** Seletor de etapa na página de detalhes. */
export function StageSelect({ id, stage }: { id: string; stage: ApplicationStage }) {
  const [pending, startTransition] = useTransition();
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      Mudar etapa
      <select
        defaultValue={stage}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value;
          startTransition(async () => {
            await moveStageAction(id, next);
          });
        }}
        className={inputClass}
      >
        {APPLICATION_STAGES.map((s) => (
          <option key={s} value={s}>
            {STAGE_LABELS[s]}
          </option>
        ))}
      </select>
    </label>
  );
}
