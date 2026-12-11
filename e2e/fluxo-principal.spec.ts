import { expect, type Page, test } from "@playwright/test";

/**
 * Fluxo principal do site, do jeito que uma pessoa usaria:
 * cadastro -> configurar filtros -> ver vagas -> candidatar -> mover etapa no quadro.
 * Roda duas vezes: tela de computador e tela de celular (ver playwright.config.ts).
 */

/** E-mail único por execução, para os testes não dependerem uns dos outros. */
function uniqueEmail() {
  return `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@teste.test`;
}

async function signUp(page: Page) {
  await page.goto("/cadastro");
  await page.getByLabel("Nome").fill("Pessoa de Teste");
  await page.getByLabel("E-mail").fill(uniqueEmail());
  await page.getByLabel("Senha").fill("senha-segura-123");
  await page.getByRole("button", { name: "Criar conta" }).click();
  // Espera o cadastro terminar (cookie de sessão gravado) antes de seguir.
  await expect(page).toHaveURL(/\/filtros$/);
}

test("rotas protegidas mandam para o login", async ({ page }) => {
  await page.goto("/painel");
  await expect(page).toHaveURL(/\/entrar\?redirectTo=%2Fpainel/);
  await expect(page.getByRole("heading", { name: "Bem-vindo de volta" })).toBeVisible();
});

test("login com e sem \"Lembre-se de mim\"", async ({ page, context }) => {
  const sessionCookie = async () => (await context.cookies()).find((c) => c.name.endsWith("_session"));
  const login = async (remember: boolean) => {
    await context.clearCookies();
    await page.goto("/entrar");
    await page.getByLabel("E-mail").fill("demo@eguavagas.dev");
    await page.getByLabel("Senha").fill("demo1234");
    await page.getByRole("checkbox", { name: /Lembre-se de mim/ }).setChecked(remember);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/painel$/);
  };

  // Marcado: cookie com validade (~30 dias), continua após fechar o navegador.
  await login(true);
  expect((await sessionCookie())?.expires).toBeGreaterThan(Date.now() / 1000 + 25 * 24 * 3600);

  // Desmarcado: cookie de sessão (expires = -1), some ao fechar o navegador.
  await login(false);
  expect((await sessionCookie())?.expires).toBe(-1);
});

test("mudar os filtros tira as vagas que não combinam mais", async ({ page }) => {
  await signUp(page);
  // Filtros abertos: a vaga pleno do seed aparece.
  await page.getByRole("button", { name: "Salvar filtros" }).click();
  await expect(page).toHaveURL(/\/vagas\?filtrosSalvos=\d+/);
  const pleno = page.locator("li").filter({ hasText: "Desenvolvedor Pleno Java" });
  await expect(pleno).toBeVisible();

  // Só estágio: a vaga pleno precisa sumir; a de estágio continua.
  await page.goto("/filtros");
  await page.getByRole("checkbox", { name: "Estágio" }).check();
  await page.getByRole("button", { name: "Salvar filtros" }).click();
  await expect(page).toHaveURL(/\/vagas\?filtrosSalvos=\d+/);
  await expect(page.locator("li").filter({ hasText: "Estágio em Suporte de TI" })).toBeVisible();
  await expect(pleno).toHaveCount(0);
});

test("cadastro mostra erros de validação", async ({ page }) => {
  await page.goto("/cadastro");
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(page.getByText("Digite um e-mail válido.")).toBeVisible();
  await expect(page.getByText("A senha precisa ter pelo menos 8 caracteres.")).toBeVisible();
});

test("cadastro → filtros → vagas → candidatar → mover etapa", async ({ page, isMobile }) => {
  // 1. Cadastro: conta nova vai direto para os filtros.
  await signUp(page);
  await expect(page).toHaveURL(/\/filtros$/);
  await expect(page.getByRole("heading", { name: "Seus filtros" })).toBeVisible();

  // 2. Filtros: deixa as sugestões e restringe as cidades presenciais.
  await page.getByLabel("Adicionar cidade").selectOption("Belém");
  await page.getByLabel("Adicionar cidade").selectOption("Ananindeua");
  await expect(page.getByRole("button", { name: "Ananindeua ✕" })).toBeVisible();
  await page.getByRole("button", { name: "Salvar filtros" }).click();

  // 3. Vagas: já aparecem as vagas dos últimos 7 dias (do seed) que combinam.
  await expect(page).toHaveURL(/\/vagas\?filtrosSalvos=\d+/);
  await expect(page.getByText(/Filtros salvos!/)).toBeVisible();
  const card = page.locator("li").filter({ hasText: "Estágio em Suporte de TI" });
  await expect(card).toBeVisible();
  await expect(card.getByText("Nova", { exact: true })).toBeVisible();
  // Os filtros começam abertos: a vaga "pleno" do seed também aparece.
  await expect(page.locator("li").filter({ hasText: "Desenvolvedor Pleno Java" }).getByText("Pleno", { exact: true })).toBeVisible();

  // 4. "Já me candidatei" transforma a vaga em candidatura.
  await card.getByRole("button", { name: "Já me candidatei" }).click();
  // Saiu da aba "Novas" e apareceu na aba "Todas" marcada como candidatada.
  await expect(card).toHaveCount(0);
  await page.getByRole("link", { name: "Todas" }).click();
  await expect(page.locator("li").filter({ hasText: "Estágio em Suporte de TI" }).getByText("📨 Candidatei")).toBeVisible();

  // 5. Quadro: a candidatura está em "Candidatei"; muda para "Entrevista".
  await page.goto("/candidaturas");
  const select = page.getByRole("combobox", { name: "Mudar etapa de Estágio em Suporte de TI" });
  if (isMobile) {
    // No celular: aba da etapa + seletor (sem arrastar).
    await page.getByRole("tab", { name: /Candidatei/ }).click();
  }
  await expect(select.filter({ visible: true })).toHaveValue("candidatei");
  await select.filter({ visible: true }).selectOption("entrevista");

  // Recarrega para garantir que foi salvo no banco, não só na tela.
  await page.reload();
  if (isMobile) await page.getByRole("tab", { name: /Entrevista/ }).click();
  await expect(select.filter({ visible: true })).toHaveValue("entrevista");

  // 6. Detalhes: a linha do tempo registrou as duas etapas.
  await page.getByRole("link", { name: /Estágio em Suporte de TI/ }).filter({ visible: true }).click();
  await expect(page.getByText('Criada em "Candidatei"')).toBeVisible();
  await expect(page.getByText("Candidatei → Entrevista")).toBeVisible();
});

test("candidatura manual e exportação CSV", async ({ page }) => {
  await signUp(page);
  await page.goto("/candidaturas/nova");
  await page.getByLabel("Empresa *").fill("Empresa Manual");
  await page.getByLabel("Cargo *").fill("Estágio em QA");
  await page.getByLabel("Link da vaga").fill("https://example.com/vaga");
  await page.getByRole("button", { name: "Criar candidatura" }).click();

  await expect(page.getByRole("heading", { name: "Estágio em QA" })).toBeVisible();

  const response = await page.request.get("/candidaturas/exportar");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("text/csv");
  expect(await response.text()).toContain("Empresa Manual,Estágio em QA,Candidatei");
});

test("landing page tem os botões principais", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("vaga nova");
  await page.getByRole("link", { name: "Criar conta grátis" }).click();
  await expect(page).toHaveURL(/\/cadastro$/);
});
