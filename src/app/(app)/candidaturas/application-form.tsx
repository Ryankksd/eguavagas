"use client";

import { useActionState } from "react";
import { Button, Card, Field, inputClass } from "@/components/ui";
import { APPLICATION_STAGES, STAGE_LABELS } from "@/lib/domain";
import { toDateTimeLocalValue } from "@/lib/format";
import type { ApplicationFormState } from "./actions";

export type ApplicationFormValues = {
  company: string;
  role: string;
  url: string | null;
  salary: string | null;
  recruiterContact: string | null;
  nextStep: string | null;
  nextStepAt: Date | null;
  notes: string;
};

const EMPTY: ApplicationFormValues = {
  company: "",
  role: "",
  url: null,
  salary: null,
  recruiterContact: null,
  nextStep: null,
  nextStepAt: null,
  notes: "",
};

/** Formulário usado para criar (com etapa inicial) e para editar uma candidatura. */
export function ApplicationForm({
  action,
  initial = EMPTY,
  showStage = false,
  submitLabel,
}: {
  action: (prev: ApplicationFormState, formData: FormData) => Promise<ApplicationFormState>;
  initial?: ApplicationFormValues;
  showStage?: boolean;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Card className="grid gap-4 sm:grid-cols-2">
        <Field label="Empresa *" name="company" errors={errors.company}>
          <input id="company" name="company" required defaultValue={initial.company} className={inputClass} />
        </Field>
        <Field label="Cargo *" name="role" errors={errors.role}>
          <input id="role" name="role" required defaultValue={initial.role} className={inputClass} />
        </Field>
        <Field label="Link da vaga" name="url" errors={errors.url}>
          <input id="url" name="url" type="url" inputMode="url" defaultValue={initial.url ?? ""} className={inputClass} />
        </Field>
        <Field label="Salário / bolsa" name="salary" errors={errors.salary}>
          <input id="salary" name="salary" placeholder="Ex.: R$ 1.500 + VT" defaultValue={initial.salary ?? ""} className={inputClass} />
        </Field>
        <Field label="Contato do recrutador" name="recruiterContact" errors={errors.recruiterContact}>
          <input
            id="recruiterContact"
            name="recruiterContact"
            placeholder="Nome, e-mail ou LinkedIn"
            defaultValue={initial.recruiterContact ?? ""}
            className={inputClass}
          />
        </Field>
        {showStage && (
          <Field label="Etapa" name="stage">
            <select id="stage" name="stage" defaultValue="candidatei" className={inputClass}>
              {APPLICATION_STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {STAGE_LABELS[stage]}
                </option>
              ))}
            </select>
          </Field>
        )}
      </Card>

      <Card className="grid gap-4 sm:grid-cols-2">
        <Field label="Próxima etapa" name="nextStep" errors={errors.nextStep}>
          <input
            id="nextStep"
            name="nextStep"
            placeholder="Ex.: Entrevista com RH"
            defaultValue={initial.nextStep ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="Data e hora" name="nextStepAt" errors={errors.nextStepAt}>
          <input
            id="nextStepAt"
            name="nextStepAt"
            type="datetime-local"
            defaultValue={toDateTimeLocalValue(initial.nextStepAt)}
            className={inputClass}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Anotações" name="notes" errors={errors.notes}>
            <textarea id="notes" name="notes" rows={5} defaultValue={initial.notes} className={`${inputClass} py-2`} />
          </Field>
        </div>
      </Card>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando..." : submitLabel}
        </Button>
        {state.saved && !pending && (
          <p role="status" className="text-sm text-accent">
            ✓ Salvo
          </p>
        )}
      </div>
    </form>
  );
}
