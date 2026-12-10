import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { DEFAULT_FILTERS, getFilters } from "@/lib/data/filters";
import { JOB_SOURCES } from "@/lib/domain";
import { isSourceAvailable } from "@/lib/sources";
import { FiltersForm } from "./filters-form";

export const metadata: Metadata = { title: "Filtros" };

export default async function FiltersPage() {
  const user = await requireUser();
  const saved = await getFilters(user.id);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Seus filtros</h1>
        <p className="mt-1 text-muted">
          {saved
            ? "Toda manhã, por volta das 7h, buscamos vagas novas com estes filtros."
            : "Primeiro passo: diga que tipo de vaga você procura. Já deixamos sugestões preenchidas."}
        </p>
      </div>
      <FiltersForm
        initial={saved ?? DEFAULT_FILTERS}
        unavailableSources={JOB_SOURCES.filter((s) => !isSourceAvailable(s))}
      />
    </div>
  );
}
