import "server-only";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { jobMatches, jobs, users } from "@/db/schema";
import { buildDigestEmail, type DigestJob } from "./email-template";
import { sendEmail } from "./email";
import { sendPushToUser } from "./push";

/**
 * Envia o resumo do dia (e-mail + push) para cada usuário que tem vagas
 * novas ainda não avisadas, e marca essas vagas como avisadas.
 */
export async function sendDailyDigests(): Promise<{ usersNotified: number; errors: string[] }> {
  const pending = await db
    .select({
      userId: users.id,
      name: users.name,
      email: users.email,
      emailDigestEnabled: users.emailDigestEnabled,
      jobId: jobs.id,
      title: jobs.title,
      company: jobs.company,
      url: jobs.url,
      source: jobs.source,
      city: jobs.city,
      modality: jobs.modality,
      level: jobs.level,
    })
    .from(jobMatches)
    .innerJoin(users, eq(jobMatches.userId, users.id))
    .innerJoin(jobs, eq(jobMatches.jobId, jobs.id))
    .where(and(isNull(jobMatches.notifiedAt), eq(jobMatches.status, "nova")));

  // Agrupa as vagas por usuário.
  const byUser = new Map<string, { name: string; email: string; emailEnabled: boolean; jobs: (DigestJob & { id: string })[] }>();
  for (const row of pending) {
    const entry = byUser.get(row.userId) ?? {
      name: row.name,
      email: row.email,
      emailEnabled: row.emailDigestEnabled,
      jobs: [],
    };
    entry.jobs.push({ id: row.jobId, ...row });
    byUser.set(row.userId, entry);
  }

  const errors: string[] = [];
  let usersNotified = 0;

  for (const [userId, entry] of byUser) {
    try {
      if (entry.emailEnabled) {
        await sendEmail(entry.email, buildDigestEmail({ userName: entry.name, jobs: entry.jobs }));
      }
      const count = entry.jobs.length;
      await sendPushToUser(userId, {
        title: count === 1 ? "Égua, vaga nova! 🎉" : `Égua, ${count} vagas novas! 🎉`,
        body: entry.jobs
          .slice(0, 3)
          .map((j) => `${j.title} — ${j.company}`)
          .join("\n"),
        url: "/vagas",
      });

      await db
        .update(jobMatches)
        .set({ notifiedAt: new Date() })
        .where(and(eq(jobMatches.userId, userId), inArray(jobMatches.jobId, entry.jobs.map((j) => j.id))));
      usersNotified++;
    } catch (error) {
      // Um usuário com problema não impede os outros de receberem.
      errors.push(`usuário ${userId}: ${(error as Error).message}`);
    }
  }

  return { usersNotified, errors };
}
