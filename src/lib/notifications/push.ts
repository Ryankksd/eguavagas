import "server-only";
import { eq } from "drizzle-orm";
import { sendNotification, setVapidDetails } from "web-push";
import { siteConfig } from "@/config/site";
import { db } from "@/db";
import { pushSubscriptions } from "@/db/schema";
import { env, features } from "@/lib/env";

/** O que o service worker (public/sw.js) recebe e mostra como notificação. */
export type PushPayload = { title: string; body: string; url: string };

let configured = false;
function configure() {
  if (configured) return;
  setVapidDetails(
    env.VAPID_SUBJECT ?? `mailto:contato@${new URL(siteConfig.url).hostname}`,
    env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    env.VAPID_PRIVATE_KEY!,
  );
  configured = true;
}

/**
 * Envia a notificação para todos os aparelhos do usuário.
 * Inscrições que o navegador já cancelou (404/410) são apagadas do banco.
 * Retorna quantos envios deram certo.
 */
export async function sendPushToUser(userId: string, payload: PushPayload): Promise<number> {
  if (!features.push) return 0;
  configure();

  const subscriptions = await db.select().from(pushSubscriptions).where(eq(pushSubscriptions.userId, userId));
  let sent = 0;

  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify(payload),
          { TTL: 60 * 60 * 12 }, // se o celular estiver offline, tenta entregar por até 12h
        );
        sent++;
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          await db.delete(pushSubscriptions).where(eq(pushSubscriptions.id, sub.id));
        } else {
          console.error("Falha no push", status, error);
        }
      }
    }),
  );

  return sent;
}
