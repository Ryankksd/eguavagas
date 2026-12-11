/**
 * Tira os prints das telas usados no README (computador e celular).
 * Uso: com o site rodando e o seed aplicado,
 *   node scripts/screenshots.mjs [url-base]
 */
import { mkdir } from "node:fs/promises";
import { chromium, devices } from "@playwright/test";

const BASE = process.argv[2] ?? "http://localhost:3000";
const OUT = "docs/screenshots";

async function login(page) {
  await page.goto(`${BASE}/entrar`);
  await page.getByLabel("E-mail").fill("demo@eguavagas.dev");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL("**/painel");
}

async function shoot(page, path, file, { fullPage = false, theme = "light" } = {}) {
  await page.emulateMedia({ colorScheme: theme });
  await page.goto(`${BASE}${path}`);
  await page.evaluate((t) => localStorage.setItem("theme", t), theme);
  await page.reload();
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: `${OUT}/${file}`, fullPage });
  console.log("✓", file);
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

// Computador
const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "pt-BR" });
const dp = await desktop.newPage();
await shoot(dp, "/", "landing-desktop.png");
await login(dp);
await shoot(dp, "/painel", "painel-desktop.png");
await shoot(dp, "/candidaturas", "quadro-desktop.png");
await shoot(dp, "/vagas?aba=todas", "vagas-desktop-escuro.png", { theme: "dark" });

// Celular
const mobile = await browser.newContext({ ...devices["Pixel 7"], locale: "pt-BR" });
const mp = await mobile.newPage();
await shoot(mp, "/", "landing-celular.png");
await login(mp);
await shoot(mp, "/vagas?aba=todas", "vagas-celular.png");
await shoot(mp, "/candidaturas", "quadro-celular.png");
await shoot(mp, "/painel", "painel-celular-escuro.png", { theme: "dark" });

await browser.close();
