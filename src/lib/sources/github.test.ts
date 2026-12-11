import { describe, expect, it } from "vitest";
import fixture from "./__fixtures__/github-issues.json";
import { type GithubIssue, normalizeGithubIssues, parseCompany, parseLocation } from "./github";

// Issues REAIS dos repositórios frontendbr/vagas e backend-br/vagas (reduzidas).
const jobs = normalizeGithubIssues(fixture as GithubIssue[], "frontendbr/vagas");
const byTitle = (text: string) => jobs.find((j) => j.title.includes(text));

describe("normalizeGithubIssues", () => {
  it("gera um id único com repositório + número da issue", () => {
    expect(jobs[0].externalId).toBe(`frontendbr/vagas#${fixture[0].number}`);
  });

  it("tira a localização entre colchetes do título", () => {
    expect(byTitle("Full Cycle Developer")?.title).toBe("Full Cycle Developer (Júnior) na Coodesh");
  });

  it("usa as labels para nível", () => {
    expect(byTitle("Full Cycle Developer")?.level).toBe("junior");
    expect(byTitle("Engenharia de IA")?.level).toBe("estagio"); // label "Estagiário"
    expect(byTitle("Sênior na Hause Tech")?.level).toBe("senior"); // label "Sênior"
  });

  it("usa as labels para modalidade", () => {
    expect(byTitle("Engenharia de IA")?.modality).toBe("remoto");
    expect(byTitle("AI Engineer Jr.")?.modality).toBe("hibrido");
    expect(byTitle("Full Cycle Developer")?.modality).toBe("presencial"); // label "Alocado"
  });

  it("extrai cidade e empresa", () => {
    expect(byTitle("AI Engineer Jr.")).toMatchObject({ city: "Recife", company: "hsnlabs" });
    expect(byTitle("Sênior na Hause Tech")).toMatchObject({ city: "Valinhos", state: "SP", company: "Hause Tech" });
  });

  it("ignora pull requests", () => {
    const pr = { ...fixture[0], number: 999, pull_request: {} } as GithubIssue;
    expect(normalizeGithubIssues([pr], "x/vagas")).toHaveLength(0);
  });
});

describe("parseLocation", () => {
  it.each([
    ["Valinhos/SP", { city: "Valinhos", state: "SP" }],
    ["Recife - Híbrido", { city: "Recife", state: null }],
    ["Nova Lima, Brasil", { city: "Nova Lima", state: null }],
    ["Remoto", { city: null, state: null }],
    [null, { city: null, state: null }],
  ])("%s", (input, expected) => {
    expect(parseLocation(input)).toEqual(expected);
  });
});

describe("parseCompany", () => {
  it("pega o último ' na ' do título", () => {
    expect(parseCompany("Estágio em Engenharia de IA na hsnlabs")).toBe("hsnlabs");
    expect(parseCompany("Dev Júnior no Banco do Pará")).toBe("Banco do Pará");
    expect(parseCompany("Dev Júnior @ Açaí Tech")).toBe("Açaí Tech");
  });

  it("retorna null sem empresa no título", () => {
    expect(parseCompany("Desenvolvedor Júnior")).toBeNull();
  });
});
