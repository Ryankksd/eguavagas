"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { backfillMatches, pruneMatches, saveFilters } from "@/lib/data/filters";
import { filtersFromFormData } from "@/lib/validation/filters";

export type FiltersFormState = {
  fieldErrors?: Record<string, string[] | undefined>;
};

export async function saveFiltersAction(_prev: FiltersFormState, formData: FormData): Promise<FiltersFormState> {
  const user = await requireUser();
  const parsed = filtersFromFormData(formData);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  await saveFilters(user.id, parsed.data);
  // Tira as vagas novas que não combinam mais (ex.: nível ou cidade que saiu do filtro).
  await pruneMatches(user.id, parsed.data);
  // Mostra na hora as vagas dos últimos 7 dias que combinam com os novos filtros.
  const found = await backfillMatches(user.id, parsed.data);

  revalidatePath("/", "layout");
  redirect(`/vagas?filtrosSalvos=${found}`);
}
