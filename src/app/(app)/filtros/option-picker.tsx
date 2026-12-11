"use client";

import { useState } from "react";
import { cn, inputClass } from "@/components/ui";

/**
 * Opção pronta. Uma opção pode valer por várias palavras: "Vendas" busca
 * "vendas", "vendedor" e "comercial" de uma vez.
 */
export type PresetOption = { label: string; words: string[] };

const key = (word: string) => word.trim().toLowerCase();

/**
 * Lê a lista salva e descobre quais opções prontas estavam marcadas.
 * O que sobrar (palavras digitadas pela pessoa) vira "extra".
 */
function splitInitial(initial: string[], presets: PresetOption[]) {
  const saved = new Set(initial.map(key));
  // Basta uma palavra da opção estar salva para ela aparecer marcada.
  const selected = presets.filter((p) => p.words.some((w) => saved.has(key(w)))).map((p) => p.label);
  const covered = new Set(presets.filter((p) => selected.includes(p.label)).flatMap((p) => p.words.map(key)));
  const extras = initial.filter((w) => !covered.has(key(w)));
  return { selected, extras };
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "min-h-10 rounded-full border px-3 text-sm transition",
        active ? "border-brand bg-brand text-brand-foreground" : "border-border bg-surface hover:border-brand",
      )}
    >
      {active ? "✓ " : ""}
      {children}
    </button>
  );
}

/** Campo para digitar uma opção que não está na lista. */
function AddOther({ label, onAdd }: { label: string; onAdd: (value: string) => void }) {
  const [text, setText] = useState("");
  const add = () => {
    if (text.trim()) onAdd(text.trim());
    setText("");
  };
  return (
    <div className="flex gap-2">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          // Enter adiciona a opção em vez de enviar o formulário inteiro.
          if (e.key === "Enter") {
            e.preventDefault();
            add();
          }
        }}
        placeholder={label}
        aria-label={label}
        maxLength={60}
        className={cn(inputClass, "h-10")}
      />
      <button type="button" onClick={add} className="shrink-0 rounded-xl border border-border px-3 text-sm hover:border-brand">
        Adicionar
      </button>
    </div>
  );
}

/**
 * Escolha por toque: opções prontas em "chips" + campo para algo diferente.
 * Envia tudo num campo escondido, separado por vírgula, no mesmo formato
 * que o servidor já entende.
 */
export function OptionPicker({
  name,
  legend,
  hint,
  presets,
  initial,
  otherLabel,
  errors,
}: {
  name: string;
  legend: string;
  hint?: string;
  presets: PresetOption[];
  initial: string[];
  otherLabel: string;
  errors?: string[];
}) {
  const [start] = useState(() => splitInitial(initial, presets));
  const [selected, setSelected] = useState<string[]>(start.selected);
  const [extras, setExtras] = useState<string[]>(start.extras);

  const toggle = (label: string) =>
    setSelected((list) => (list.includes(label) ? list.filter((l) => l !== label) : [...list, label]));
  const addExtra = (value: string) =>
    setExtras((list) => (list.some((w) => key(w) === key(value)) ? list : [...list, value]));

  const words = [...presets.filter((p) => selected.includes(p.label)).flatMap((p) => p.words), ...extras];

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      {hint && <p className="-mt-1 text-xs text-muted">{hint}</p>}
      <input type="hidden" name={name} value={words.join(", ")} />
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <Chip key={p.label} active={selected.includes(p.label)} onClick={() => toggle(p.label)}>
            {p.label}
          </Chip>
        ))}
        {extras.map((w) => (
          <Chip key={w} active onClick={() => setExtras((list) => list.filter((x) => x !== w))}>
            {w} ✕
          </Chip>
        ))}
      </div>
      <AddOther label={otherLabel} onAdd={addExtra} />
      {errors?.map((e) => (
        <p key={e} className="text-sm text-red-600 dark:text-red-400">
          {e}
        </p>
      ))}
    </fieldset>
  );
}

/**
 * Cidades: são muitas para mostrar todas como chips, então a pessoa escolhe
 * numa lista e as escolhidas aparecem como chips removíveis.
 */
export function CityPicker({
  name,
  groups,
  initial,
  errors,
}: {
  name: string;
  groups: { label: string; cities: string[] }[];
  initial: string[];
  errors?: string[];
}) {
  const [cities, setCities] = useState<string[]>(initial);
  const add = (city: string) => {
    if (city && !cities.some((c) => key(c) === key(city))) setCities([...cities, city]);
  };

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium">Cidades aceitas (vagas presenciais e híbridas)</legend>
      <p className="-mt-1 text-xs text-muted">Vagas remotas passam sempre. Nenhuma cidade escolhida = qualquer cidade.</p>
      <input type="hidden" name={name} value={cities.join(", ")} />
      {cities.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {cities.map((city) => (
            <Chip key={city} active onClick={() => setCities(cities.filter((c) => c !== city))}>
              {city} ✕
            </Chip>
          ))}
        </div>
      )}
      <select
        aria-label="Adicionar cidade"
        value=""
        onChange={(e) => add(e.target.value)}
        className={inputClass}
      >
        <option value="">+ Escolher cidade</option>
        {groups.map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.cities.map((city) => (
              <option key={city} value={city} disabled={cities.includes(city)}>
                {city}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <AddOther label="Outra cidade" onAdd={add} />
      {errors?.map((e) => (
        <p key={e} className="text-sm text-red-600 dark:text-red-400">
          {e}
        </p>
      ))}
    </fieldset>
  );
}
