import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { applicationEvents, applications } from "@/db/schema";
import type { ApplicationStage } from "@/lib/domain";

/**
 * Candidaturas (quadro Kanban). Toda consulta filtra por userId: um usuário
 * nunca consegue ler ou alterar a candidatura de outro, mesmo chutando o id.
 */

export type ApplicationInput = {
  company: string;
  role: string;
  url: string | null;
  salary: string | null;
  recruiterContact: string | null;
  nextStep: string | null;
  nextStepAt: Date | null;
  notes: string;
};

export async function listApplications(userId: string) {
  return db
    .select()
    .from(applications)
    .where(eq(applications.userId, userId))
    .orderBy(desc(applications.updatedAt));
}

export async function getApplication(userId: string, id: string) {
  const [application] = await db
    .select()
    .from(applications)
    .where(and(eq(applications.id, id), eq(applications.userId, userId)))
    .limit(1);
  if (!application) return null;

  const events = await db
    .select()
    .from(applicationEvents)
    .where(eq(applicationEvents.applicationId, id))
    .orderBy(asc(applicationEvents.createdAt));

  return { ...application, events };
}

export async function findApplicationByJob(userId: string, jobId: string) {
  const [application] = await db
    .select()
    .from(applications)
    .where(and(eq(applications.userId, userId), eq(applications.jobId, jobId)))
    .limit(1);
  return application ?? null;
}

/** Cria a candidatura e o primeiro evento da linha do tempo, numa transação. */
export async function createApplication(
  userId: string,
  input: Partial<ApplicationInput> & Pick<ApplicationInput, "company" | "role">,
  stage: ApplicationStage = "salva",
  jobId: string | null = null,
): Promise<string> {
  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(applications)
      .values({ userId, jobId, stage, ...input, notes: input.notes ?? "" })
      .returning({ id: applications.id });
    await tx.insert(applicationEvents).values({ applicationId: created.id, fromStage: null, toStage: stage });
    return created.id;
  });
}

export async function updateApplication(userId: string, id: string, input: ApplicationInput): Promise<boolean> {
  const result = await db
    .update(applications)
    .set({ ...input, updatedAt: new Date() })
    .where(and(eq(applications.id, id), eq(applications.userId, userId)))
    .returning({ id: applications.id });
  return result.length > 0;
}

/**
 * Muda a etapa e registra o evento na linha do tempo.
 * Transação: ou as duas coisas acontecem, ou nenhuma.
 */
export async function moveApplication(userId: string, id: string, toStage: ApplicationStage): Promise<boolean> {
  return db.transaction(async (tx) => {
    const [current] = await tx
      .select({ stage: applications.stage })
      .from(applications)
      .where(and(eq(applications.id, id), eq(applications.userId, userId)))
      .limit(1);
    if (!current) return false;
    if (current.stage === toStage) return true;

    await tx.update(applications).set({ stage: toStage, updatedAt: new Date() }).where(eq(applications.id, id));
    await tx.insert(applicationEvents).values({ applicationId: id, fromStage: current.stage, toStage });
    return true;
  });
}

export async function deleteApplication(userId: string, id: string): Promise<void> {
  await db.delete(applications).where(and(eq(applications.id, id), eq(applications.userId, userId)));
}
