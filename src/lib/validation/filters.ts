import { z } from "zod";
import { JOB_LEVELS, JOB_SOURCES, MODALITIES } from "@/db/schema";

/** "estágio, QA\nsuporte" -> ["estágio", "QA", "suporte"] (sem vazios nem repetidos). */
export function splitList(text: string): string[] {
  const items = text
    .split(/[,;\n]/)
    .map((item) => item.trim().replace(/\s+/g, " "))
    .filter(Boolean);
  // Remove repetidos ignorando maiúsculas.
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const list = (max: number) =>
  z
    .string()
    .default("")
    .transform(splitList)
    .pipe(z.array(z.string().max(60, { error: "Cada item pode ter até 60 caracteres." })).max(max, { error: `Use no máximo ${max} itens.` }));

export const filtersSchema = z.object({
  // Limites folgados: cada opção pronta da tela vale por várias palavras.
  keywords: list(150),
  excludedKeywords: list(60),
  cities: list(40),
  levels: z.array(z.enum(JOB_LEVELS)).default([]),
  modalities: z.array(z.enum(MODALITIES)).default([]),
  sources: z.array(z.enum(JOB_SOURCES)).min(1, { error: "Escolha pelo menos uma fonte." }),
});

/** Lê o FormData (checkboxes chegam como vários valores com o mesmo nome). */
export function filtersFromFormData(formData: FormData) {
  return filtersSchema.safeParse({
    keywords: formData.get("keywords") ?? "",
    excludedKeywords: formData.get("excludedKeywords") ?? "",
    cities: formData.get("cities") ?? "",
    levels: formData.getAll("levels"),
    modalities: formData.getAll("modalities"),
    sources: formData.getAll("sources"),
  });
}
