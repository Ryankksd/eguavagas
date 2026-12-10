import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/**
 * Manifesto do PWA: é o que permite "instalar" o app na tela inicial do
 * celular, com ícone e abrindo em tela cheia (sem a barra do navegador).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.shortName,
    description: siteConfig.description,
    lang: siteConfig.locale,
    start_url: "/painel",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0c0a09",
    theme_color: siteConfig.themeColor,
    categories: ["productivity", "business"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Vagas novas", url: "/vagas" },
      { name: "Quadro", url: "/candidaturas" },
    ],
  };
}
