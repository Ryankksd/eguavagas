import { describe, expect, it } from "vitest";
import fixture from "./__fixtures__/adzuna.json";
import { type AdzunaResponse, normalizeAdzuna } from "./adzuna";

// Exemplo no formato da documentação oficial (developer.adzuna.com/docs/search),
// com dados fictícios do Brasil.
const jobs = normalizeAdzuna(fixture as AdzunaResponse);

describe("normalizeAdzuna", () => {
  it("converte todas as vagas", () => {
    expect(jobs).toHaveLength(fixture.results.length);
    expect(jobs[0]).toMatchObject({ source: "adzuna", externalId: "4511223344", company: "Açaí Tech" });
  });

  it("usa area para cidade e estado (sigla)", () => {
    expect(jobs[0]).toMatchObject({ city: "Belém", state: "PA" });
    expect(jobs[1]).toMatchObject({ city: null, state: "SP" });
  });

  it("tira o HTML do título e do resumo", () => {
    for (const job of jobs) {
      expect(job.title).not.toMatch(/<[a-z]/i);
      expect(job.summary).not.toMatch(/<[a-z]/i);
    }
  });

  it("detecta nível e modalidade", () => {
    expect(jobs[0]).toMatchObject({ level: "estagio", modality: "presencial" });
    expect(jobs[1]).toMatchObject({ level: "junior", modality: "remoto" });
  });

  it("aceita vaga sem empresa e sem local", () => {
    const [job] = normalizeAdzuna({ results: [{ id: "1", title: "Trainee", redirect_url: "https://x" }] });
    expect(job).toMatchObject({ company: "Empresa não informada", city: null, state: null, publishedAt: null });
  });
});
