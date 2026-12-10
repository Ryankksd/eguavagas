"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import {
  createApplication,
  deleteApplication,
  moveApplication,
  updateApplication,
} from "@/lib/data/applications";
import { applicationFromFormData, stageSchema } from "@/lib/validation/application";

export type ApplicationFormState = {
  fieldErrors?: Record<string, string[] | undefined>;
  saved?: boolean;
};

export async function createApplicationAction(
  _prev: ApplicationFormState,
  formData: FormData,
): Promise<ApplicationFormState> {
  const user = await requireUser();
  const parsed = applicationFromFormData(formData);
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };

  const { stage, ...input } = parsed.data;
  const id = await createApplication(user.id, input, stage);
  revalidatePath("/", "layout");
  redirect(`/candidaturas/${id}`);
}

export async function updateApplicationAction(
  id: string,
  _prev: ApplicationFormState,
  formData: FormData,
): Promise<ApplicationFormState> {
  const user = await requireUser();
  const parsed = applicationFromFormData(formData);
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };

  // A etapa muda por moveStageAction (que registra a linha do tempo), não por aqui.
  const { company, role, url, salary, recruiterContact, nextStep, nextStepAt, notes } = parsed.data;
  await updateApplication(user.id, id, { company, role, url, salary, recruiterContact, nextStep, nextStepAt, notes });
  revalidatePath("/", "layout");
  return { saved: true };
}

/** Muda a etapa (botão no celular ou arrastar e soltar no computador). */
export async function moveStageAction(id: string, stage: string): Promise<{ ok: boolean }> {
  const user = await requireUser();
  const parsedStage = stageSchema.safeParse(stage);
  if (!z.uuid().safeParse(id).success || !parsedStage.success) return { ok: false };

  const ok = await moveApplication(user.id, id, parsedStage.data);
  revalidatePath("/", "layout");
  return { ok };
}

export async function deleteApplicationAction(id: string): Promise<void> {
  const user = await requireUser();
  if (!z.uuid().safeParse(id).success) return;
  await deleteApplication(user.id, id);
  revalidatePath("/", "layout");
  redirect("/candidaturas");
}
