import { defineConfig, devices } from "@playwright/test";

/**
 * Testes de ponta a ponta (E2E): o Playwright abre um navegador de verdade e
 * usa o app como uma pessoa usaria.
 *
 * Antes de rodar: `npm run build`. O servidor de teste usa um banco separado
 * (.pglite-e2e) com os dados de exemplo do seed, ou o DATABASE_URL no CI.
 */
const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "computador", use: { ...devices["Desktop Chrome"] } },
    { name: "celular", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // Prepara o banco de teste e sobe o app já compilado.
    command: `npm run db:migrate && npm run db:seed && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/api/health`,
    timeout: 120_000,
    reuseExistingServer: !process.env.CI,
    env: { PGLITE_DIR: ".pglite-e2e", NEXT_PUBLIC_APP_URL: `http://localhost:${PORT}` },
  },
});
