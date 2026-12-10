/**
 * Identidade do app em UM lugar só.
 *
 * Para trocar o nome do app, mude apenas este arquivo: título das páginas,
 * e-mails, manifesto do PWA e notificações leem daqui.
 */
export const siteConfig = {
  name: "ÉguaVaga",
  /** Versão sem acento/espaços, usada em slugs, chaves e nomes técnicos. */
  slug: "eguavaga",
  /** Nome curto para a tela inicial do celular (PWA). */
  shortName: "ÉguaVaga",
  tagline: "Égua, vaga nova! Estágio e júnior direto no teu celular.",
  description:
    "Rastreador de vagas de estágio e júnior: busca vagas toda manhã, avisa por push e e-mail e organiza suas candidaturas num quadro Kanban.",
  locale: "pt-BR",
  /** Cor principal (barra do navegador no celular e ícones). */
  themeColor: "#7c3aed",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;

export type SiteConfig = typeof siteConfig;
