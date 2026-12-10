/**
 * Gera os ícones PNG do app a partir de um SVG, usando o Chromium do Playwright.
 * Uso: node scripts/generate-icons.mjs
 * (Os PNGs gerados ficam no repositório; só rode de novo se mudar o desenho.)
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const BRAND = "#7c3aed";
const BRAND_DARK = "#4c1d95";
const ACCENT = "#4ade80";

/** Ícone: quadrado roxo com "É" branco e uma bolinha verde de "vaga nova". */
function iconSvg({ padding = 0, rounded = true }) {
  const inner = 512 - padding * 2;
  const scale = inner / 512;
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${BRAND}"/>
        <stop offset="1" stop-color="${BRAND_DARK}"/>
      </linearGradient>
    </defs>
    <rect width="512" height="512" rx="${rounded ? 112 : 0}" fill="url(#g)"/>
    <g transform="translate(${padding} ${padding}) scale(${scale})">
      <text x="236" y="392" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="330" fill="#fff">É</text>
      <circle cx="398" cy="140" r="56" fill="${ACCENT}" stroke="#fff" stroke-width="16"/>
    </g>
  </svg>`;
}

/** Badge: silhueta branca em fundo transparente (o Android pinta da cor do sistema). */
const badgeSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <text x="256" y="420" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="440" fill="#fff">É</text>
  </svg>`;

const outputs = [
  { file: "public/icons/icon-192.png", size: 192, svg: iconSvg({}) },
  { file: "public/icons/icon-512.png", size: 512, svg: iconSvg({}) },
  // "maskable": o Android corta o ícone em círculo/gota; precisa de margem e sem cantos arredondados.
  { file: "public/icons/icon-maskable-512.png", size: 512, svg: iconSvg({ padding: 80, rounded: false }) },
  { file: "public/icons/badge-96.png", size: 96, svg: badgeSvg },
  { file: "src/app/icon.png", size: 192, svg: iconSvg({}) },
  { file: "src/app/apple-icon.png", size: 180, svg: iconSvg({ rounded: false }) },
];

await mkdir("public/icons", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();

for (const { file, size, svg } of outputs) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">
      <div style="width:${size}px;height:${size}px">${svg.replace('width="512" height="512"', `width="${size}" height="${size}"`)}</div>
    </body></html>`,
  );
  await page.screenshot({ path: file, omitBackground: true });
  console.log("✓", file);
}

await browser.close();
