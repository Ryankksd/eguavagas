import { z } from "zod";
import { APPLICATION_STAGES } from "@/lib/domain";
import { fromDateTimeLocalValue } from "@/lib/format";

/** Texto opcional: vazio vira null no banco. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `Use no máximo ${max} caracteres.` })
    .transform((v) => v || null);

export const applicationSchema = z.object({
  company: z.string().trim().min(1, { error: "Informe a empresa." }).max(120),
  role: z.string().trim().min(1, { error: "Informe o cargo." }).max(160),
  url: z
    .string()
    .trim()
    .transform((v) => v || null)
    .pipe(z.url({ protocol: /^https?$/, error: "Use um link começando com http:// ou https://" }).nullable()),
  salary: optionalText(80),
  recruiterContact: optionalText(200),
  nextStep: optionalText(160),
  nextStepAt: z.string().transform(fromDateTimeLocalValue),
  notes: z.string().max(5000, { error: "Anotações muito longas." }).default(""),
});

export const newApplicationSchema = applicationSchema.extend({
  stage: z.enum(APPLICATION_STAGES).default("salva"),
});

export function applicationFromFormData(formData: FormData) {
  const get = (key: string) => String(formData.get(key) ?? "");
  return newApplicationSchema.safeParse({
    company: get("company"),
    role: get("role"),
    url: get("url"),
    salary: get("salary"),
    recruiterContact: get("recruiterContact"),
    nextStep: get("nextStep"),
    nextStepAt: get("nextStepAt"),
    notes: get("notes"),
    stage: formData.get("stage") ?? undefined,
  });
}

export const stageSchema = z.enum(APPLICATION_STAGES);
