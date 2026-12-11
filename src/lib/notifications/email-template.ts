import type { JobLevel, JobSource, Modality } from "@/lib/domain";
import { siteConfig } from "@/config/site";
import { LEVEL_LABELS, MODALITY_LABELS } from "@/lib/sources/detect";

/**
 * Monta o e-mail do resumo diário. Função pura (só texto entra e sai),
 * então dá para testar sem enviar e-mail nenhum.
 *
 * E-mails usam HTML antigo (tabelas e estilos inline) porque Gmail e Outlook
 * ignoram boa parte do CSS moderno.
 */

export type DigestJob = {
  title: string;
  company: string;
  url: string;
  source: JobSource;
  city: string | null;
  modality: Modality | null;
  level: JobLevel;
};

export type DigestEmail = { subject: string; html: string; text: string };

const SOURCE_NAMES: Record<JobSource, string> = {
  gupy: "Gupy",
  github: "GitHub",
  empresas: "Site da empresa",
  adzuna: "Adzuna",
  remotive: "Remotive",
};

/** Escapa caracteres especiais para nenhum título de vaga "quebrar" (ou injetar) HTML no e-mail. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function jobDetails(job: DigestJob): string {
  return [
    LEVEL_LABELS[job.level] !== "Outro" ? LEVEL_LABELS[job.level] : null,
    job.modality ? MODALITY_LABELS[job.modality] : null,
    job.modality !== "remoto" ? job.city : null,
    SOURCE_NAMES[job.source],
  ]
    .filter(Boolean)
    .join(" · ");
}

export function buildDigestEmail({
  userName,
  jobs,
  appUrl = siteConfig.url,
  maxJobs = 20,
}: {
  userName: string;
  jobs: DigestJob[];
  appUrl?: string;
  maxJobs?: number;
}): DigestEmail {
  const count = jobs.length;
  const firstName = userName.trim().split(/\s+/)[0] || "você";
  const shown = jobs.slice(0, maxJobs);
  const hidden = count - shown.length;
  const subject =
    count === 1 ? `Égua! 1 vaga nova pra você hoje` : `Égua! ${count} vagas novas pra você hoje`;
  const newJobsUrl = `${appUrl}/vagas`;
  const settingsUrl = `${appUrl}/configuracoes`;

  const rows = shown
    .map(
      (job) => `
        <tr>
          <td style="padding:14px 0;border-bottom:1px solid #e7e5e4;">
            <a href="${escapeHtml(job.url)}" style="color:#1c1917;font-size:16px;font-weight:700;text-decoration:none;">${escapeHtml(job.title)}</a>
            <div style="color:#57534e;font-size:14px;margin-top:2px;">${escapeHtml(job.company)}</div>
            <div style="color:#78716c;font-size:12px;margin-top:4px;">${escapeHtml(jobDetails(job))}</div>
          </td>
        </tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="pt-BR">
  <body style="margin:0;background:#fafaf9;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fafaf9;padding:24px 12px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e7e5e4;border-radius:16px;padding:24px;">
          <tr><td style="color:${siteConfig.themeColor};font-size:20px;font-weight:800;">${escapeHtml(siteConfig.name)}</td></tr>
          <tr><td style="padding-top:12px;color:#1c1917;font-size:22px;font-weight:800;">Bom dia, ${escapeHtml(firstName)}! ☀️</td></tr>
          <tr><td style="padding-top:6px;color:#57534e;font-size:15px;">
            ${count === 1 ? "Encontramos <strong>1 vaga nova</strong>" : `Encontramos <strong>${count} vagas novas</strong>`} que combinam com seus filtros.
          </td></tr>
          <tr><td style="padding-top:8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
          ${hidden > 0 ? `<tr><td style="padding-top:12px;color:#57534e;font-size:14px;">E mais ${hidden} no site.</td></tr>` : ""}
          <tr><td style="padding-top:20px;">
            <a href="${escapeHtml(newJobsUrl)}" style="display:inline-block;background:${siteConfig.themeColor};color:#ffffff;font-weight:700;font-size:15px;padding:12px 20px;border-radius:12px;text-decoration:none;">Ver todas no app</a>
          </td></tr>
          <tr><td style="padding-top:24px;color:#a8a29e;font-size:12px;">
            Você recebe este resumo porque ativou o e-mail diário no ${escapeHtml(siteConfig.name)}.
            <a href="${escapeHtml(settingsUrl)}" style="color:#a8a29e;">Desligar e-mails</a>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;

  // Versão só texto: alguns leitores de e-mail e filtros de spam preferem.
  const text = [
    `Bom dia, ${firstName}!`,
    `${count} vaga(s) nova(s) combinam com seus filtros:`,
    "",
    ...shown.map((job) => `- ${job.title} — ${job.company} (${jobDetails(job)})\n  ${job.url}`),
    hidden > 0 ? `\nE mais ${hidden} no site.` : "",
    "",
    `Ver todas: ${newJobsUrl}`,
    `Desligar e-mails: ${settingsUrl}`,
  ].join("\n");

  return { subject, html, text };
}
