"use client";

import { useActionState } from "react";
import { Button, Card, Field, inputClass } from "@/components/ui";
import { JOB_LEVELS, JOB_SOURCES, type JobLevel, type JobSource, LEVEL_LABELS, MODALITY_LABELS, type Modality } from "@/lib/domain";
import type { MatchFilters } from "@/lib/matching";
import { saveFiltersAction } from "./actions";

const LEVEL_OPTIONS: { value: JobLevel; label: string }[] = JOB_LEVELS.filter((l) => l !== "outro").map((value) => ({
  value,
  label: LEVEL_LABELS[value],
}));

const SOURCE_INFO: Record<(typeof JOB_SOURCES)[number], { label: string; hint: string }> = {
  gupy: { label: "Gupy", hint: "Maior portal de vagas do Brasil" },
  github: { label: "GitHub", hint: "Repositórios de vagas das comunidades de tecnologia" },
  empresas: { label: "Sites das empresas", hint: "Direto da página de carreira de VTEX, Stone, C6, XP, CI&T e outras" },
  adzuna: { label: "Adzuna", hint: "Junta vagas de vários sites de emprego do Brasil" },
  remotive: { label: "Remotive", hint: "Vagas remotas internacionais (em inglês)" },
};

function CheckboxGroup<T extends string>({
  name,
  legend,
  options,
  defaultValues,
  errors,
}: {
  name: string;
  legend: string;
  options: { value: T; label: string; hint?: string; disabled?: boolean }[];
  defaultValues: T[];
  errors?: string[];
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border px-3 has-checked:border-brand has-checked:bg-brand/10 has-disabled:cursor-not-allowed has-disabled:opacity-50"
          >
            <input
              type="checkbox"
              name={name}
              value={option.value}
              defaultChecked={defaultValues.includes(option.value)}
              disabled={option.disabled}
              className="size-4 accent-[var(--brand)]"
            />
            <span className="text-sm">
              {option.label}
              {option.hint && <span className="block text-xs text-muted">{option.hint}</span>}
            </span>
          </label>
        ))}
      </div>
      {errors?.map((e) => (
        <p key={e} className="text-sm text-red-600 dark:text-red-400">
          {e}
        </p>
      ))}
    </fieldset>
  );
}

export function FiltersForm({
  initial,
  unavailableSources,
}: {
  initial: MatchFilters;
  /** Fontes que precisam de configuração que este servidor ainda não tem. */
  unavailableSources: JobSource[];
}) {
  const [state, action, pending] = useActionState(saveFiltersAction, {});
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} className="flex flex-col gap-4">
      <Card className="flex flex-col gap-4">
        <Field
          label="Palavras-chave"
          name="keywords"
          errors={errors.keywords}
          hint="Separe por vírgula. A vaga precisa ter pelo menos uma. Deixe vazio para ver vagas de qualquer área. Ex.: vendas, enfermagem, desenvolvedor"
        >
          <textarea id="keywords" name="keywords" rows={2} defaultValue={initial.keywords.join(", ")} className={`${inputClass} py-2`} />
        </Field>
        <Field
          label="Palavras a excluir"
          name="excludedKeywords"
          errors={errors.excludedKeywords}
          hint="Vagas com essas palavras no título são ignoradas. Ex.: telemarketing, comissão"
        >
          <textarea
            id="excludedKeywords"
            name="excludedKeywords"
            rows={2}
            defaultValue={initial.excludedKeywords.join(", ")}
            className={`${inputClass} py-2`}
          />
        </Field>
      </Card>

      <Card className="flex flex-col gap-5">
        <CheckboxGroup name="levels" legend="Nível (nenhum marcado = todos)" options={LEVEL_OPTIONS} defaultValues={initial.levels} errors={errors.levels} />
        <CheckboxGroup
          name="modalities"
          legend="Modalidade"
          options={(Object.keys(MODALITY_LABELS) as Modality[]).map((m) => ({ value: m, label: MODALITY_LABELS[m] }))}
          defaultValues={initial.modalities}
          errors={errors.modalities}
        />
        <Field
          label="Cidades aceitas (vagas presenciais e híbridas)"
          name="cities"
          errors={errors.cities}
          hint="Ex.: Belém, Ananindeua. Vagas remotas passam sempre. Deixe vazio para aceitar qualquer cidade."
        >
          <input id="cities" name="cities" defaultValue={initial.cities.join(", ")} className={inputClass} />
        </Field>
      </Card>

      <Card>
        <CheckboxGroup
          name="sources"
          legend="Fontes"
          options={JOB_SOURCES.map((s) => ({
            value: s,
            label: SOURCE_INFO[s].label,
            hint: unavailableSources.includes(s) ? "Desligada neste servidor" : SOURCE_INFO[s].hint,
            disabled: unavailableSources.includes(s),
          }))}
          defaultValues={initial.sources}
          errors={errors.sources}
        />
      </Card>

      <Button type="submit" disabled={pending} className="sticky bottom-20 shadow-lg md:static md:shadow-none">
        {pending ? "Salvando e buscando vagas..." : "Salvar filtros"}
      </Button>
    </form>
  );
}
