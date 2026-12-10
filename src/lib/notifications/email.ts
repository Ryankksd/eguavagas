import "server-only";
import { env, features } from "@/lib/env";
import type { DigestEmail } from "./email-template";

/**
 * Envia e-mail pela API HTTP do Resend (sem SDK: é só um POST).
 * Retorna false quando o e-mail está desligado (sem RESEND_API_KEY).
 */
export async function sendEmail(to: string, email: DigestEmail): Promise<boolean> {
  if (!features.email) return false;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: env.EMAIL_FROM, to, subject: email.subject, html: email.html, text: email.text }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    throw new Error(`Resend respondeu ${response.status}: ${await response.text()}`);
  }
  return true;
}
