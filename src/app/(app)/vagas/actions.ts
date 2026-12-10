"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { createApplication, findApplicationByJob, moveApplication } from "@/lib/data/applications";
import { getUserJob, setMatchStatus } from "@/lib/data/jobs";

const jobActionSchema = z.object({
  jobId: z.uuid(),
  action: z.enum(["salvar", "candidatei", "descartar", "restaurar"]),
});

/**
 * Ações de cada vaga da lista:
 *  - salvar: vai para "Salvas" no quadro
 *  - candidatei: vira candidatura na coluna "Candidatei"
 *  - descartar / restaurar: esconde ou volta a mostrar
 */
export async function jobAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = jobActionSchema.safeParse({ jobId: formData.get("jobId"), action: formData.get("action") });
  if (!parsed.success) return;
  const { jobId, action } = parsed.data;

  // Garante que a vaga é mesmo deste usuário.
  const job = await getUserJob(user.id, jobId);
  if (!job) return;

  if (action === "descartar") {
    await setMatchStatus(user.id, jobId, "descartada");
  } else if (action === "restaurar") {
    await setMatchStatus(user.id, jobId, "nova");
  } else {
    const stage = action === "salvar" ? "salva" : "candidatei";
    const existing = await findApplicationByJob(user.id, jobId);
    if (existing) {
      // Não volta etapa: se já está em "entrevista", "salvar" não muda nada.
      if (stage === "candidatei" && existing.stage === "salva") await moveApplication(user.id, existing.id, stage);
    } else {
      await createApplication(
        user.id,
        { company: job.company, role: job.title, url: job.url, notes: "" },
        stage,
        job.id,
      );
    }
    await setMatchStatus(user.id, jobId, stage === "salva" ? "salva" : "candidatada");
  }

  revalidatePath("/", "layout");
}
