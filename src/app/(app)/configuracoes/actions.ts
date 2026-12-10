"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { pushSubscriptions, users } from "@/db/schema";
import { deleteSession, requireUser } from "@/lib/auth/session";

export async function setEmailDigestAction(enabled: boolean): Promise<void> {
  const user = await requireUser();
  await db.update(users).set({ emailDigestEnabled: enabled }).where(eq(users.id, user.id));
  revalidatePath("/configuracoes");
}

/** Formato que o navegador entrega em PushSubscription.toJSON(). */
const subscriptionSchema = z.object({
  endpoint: z.url({ protocol: /^https$/ }),
  keys: z.object({ p256dh: z.string().min(1).max(200), auth: z.string().min(1).max(100) }),
});

export async function savePushSubscriptionAction(subscription: unknown): Promise<{ ok: boolean }> {
  const user = await requireUser();
  const parsed = subscriptionSchema.safeParse(subscription);
  if (!parsed.success) return { ok: false };

  const { endpoint, keys } = parsed.data;
  // O mesmo aparelho pode se reinscrever: atualizamos em vez de duplicar.
  await db
    .insert(pushSubscriptions)
    .values({ userId: user.id, endpoint, p256dh: keys.p256dh, auth: keys.auth })
    .onConflictDoUpdate({
      target: pushSubscriptions.endpoint,
      set: { userId: user.id, p256dh: keys.p256dh, auth: keys.auth },
    });
  return { ok: true };
}

export async function deletePushSubscriptionAction(endpoint: string): Promise<void> {
  const user = await requireUser();
  await db
    .delete(pushSubscriptions)
    .where(and(eq(pushSubscriptions.userId, user.id), eq(pushSubscriptions.endpoint, endpoint)));
}

/** Exclui a conta e TUDO ligado a ela (o banco apaga em cascata). Direito previsto na LGPD. */
export async function deleteAccountAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  if (formData.get("confirm") !== "EXCLUIR") return;
  await deleteSession();
  await db.delete(users).where(eq(users.id, user.id));
  redirect("/");
}
