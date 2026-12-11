/**
 * Identidade do site em UM lugar só.
 *
 * Para trocar o nome, mude apenas este arquivo: título das páginas,
 * e-mails e notificações leem daqui.
 */
export const siteConfig = {
  name: "ÉguaVagas",
  /** Versão sem acento/espaços, usada em slugs, chaves e nomes técnicos. */
  slug: "eguavagas",
  tagline: "Égua, vaga nova! Estágio e júnior todo dia, no computador ou no celular.",
  description:
    "Site que rastreia vagas de estágio e júnior: busca vagas toda manhã, avisa por notificação e e-mail e organiza suas candidaturas num quadro Kanban.",
  locale: "pt-BR",
  /** Cor principal (barra do navegador no celular e ícones). */
  themeColor: "#7c3aed",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;

export type SiteConfig = typeof siteConfig;
