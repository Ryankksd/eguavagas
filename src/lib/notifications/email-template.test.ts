import { describe, expect, it } from "vitest";
import { buildDigestEmail, type DigestJob, escapeHtml } from "./email-template";

const job = (i: number, overrides: Partial<DigestJob> = {}): DigestJob => ({
  title: `Estágio ${i}`,
  company: `Empresa ${i}`,
  url: `https://example.com/vaga/${i}`,
  source: "gupy",
  city: "Belém",
  modality: "presencial",
  level: "estagio",
  ...overrides,
});

describe("buildDigestEmail", () => {
  it("assunto no singular e no plural", () => {
    expect(buildDigestEmail({ userName: "Ana", jobs: [job(1)] }).subject).toBe("Égua! 1 vaga nova pra você hoje");
    expect(buildDigestEmail({ userName: "Ana", jobs: [job(1), job(2)] }).subject).toBe(
      "Égua! 2 vagas novas pra você hoje",
    );
  });

  it("cumprimenta pelo primeiro nome", () => {
    const email = buildDigestEmail({ userName: "Ana Clara Souza", jobs: [job(1)] });
    expect(email.html).toContain("Bom dia, Ana!");
    expect(email.text).toContain("Bom dia, Ana!");
  });

  it("lista título, empresa e link de cada vaga", () => {
    const email = buildDigestEmail({ userName: "Ana", jobs: [job(1), job(2)], appUrl: "https://app.test" });
    for (const i of [1, 2]) {
      expect(email.html).toContain(`Estágio ${i}`);
      expect(email.html).toContain(`Empresa ${i}`);
      expect(email.html).toContain(`https://example.com/vaga/${i}`);
      expect(email.text).toContain(`https://example.com/vaga/${i}`);
    }
    expect(email.html).toContain("https://app.test/vagas");
    expect(email.html).toContain("https://app.test/configuracoes");
  });

  it("mostra detalhes legíveis (nível, modalidade, cidade, fonte)", () => {
    const email = buildDigestEmail({ userName: "Ana", jobs: [job(1)] });
    expect(email.text).toContain("Estágio · Presencial · Belém · Gupy");
  });

  it("não mostra cidade para vaga remota", () => {
    const email = buildDigestEmail({ userName: "Ana", jobs: [job(1, { modality: "remoto", city: "São Paulo" })] });
    expect(email.text).not.toContain("São Paulo");
  });

  it("limita a quantidade e avisa quantas faltam", () => {
    const jobs = Array.from({ length: 25 }, (_, i) => job(i));
    const email = buildDigestEmail({ userName: "Ana", jobs, maxJobs: 20 });
    expect(email.html).toContain("E mais 5 no site.");
    expect(email.html).not.toContain("Estágio 24<");
  });

  it("escapa HTML vindo das vagas (evita injeção no e-mail)", () => {
    const email = buildDigestEmail({ userName: "Ana", jobs: [job(1, { title: '<script>alert("x")</script>' })] });
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("&lt;script&gt;");
  });
});

describe("escapeHtml", () => {
  it("escapa os 5 caracteres especiais", () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  });
});
