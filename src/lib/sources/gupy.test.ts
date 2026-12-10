import { describe, expect, it } from "vitest";
import fixture from "./__fixtures__/gupy.json";
import { type GupyResponse, normalizeGupy } from "./gupy";

// O arquivo de exemplo é uma resposta REAL da API da Gupy (reduzida).
const jobs = normalizeGupy(fixture as GupyResponse);

describe("normalizeGupy", () => {
  it("converte todas as vagas da resposta", () => {
    expect(jobs).toHaveLength(fixture.data.length);
  });

  it("preenche os campos do formato padrão", () => {
    const [job] = jobs;
    expect(job).toMatchObject({
      source: "gupy",
      externalId: String(fixture.data[0].id),
      title: fixture.data[0].name,
      company: fixture.data[0].careerPageName,
      city: "Rio de Janeiro",
    });
    expect(job.publishedAt).toBeInstanceOf(Date);
  });

  it("usa o tipo da vaga para o nível (estágio)", () => {
    const internship = jobs.find((j) => j.title.startsWith("Estágio em Rotina"));
    expect(internship?.level).toBe("estagio");
  });

  it("detecta júnior pelo título quando o tipo é genérico", () => {
    const junior = jobs.find((j) => j.title.includes("Desenvolvedor(a) Junior Fullstack"));
    expect(junior?.level).toBe("junior");
  });

  it("converte workplaceType em modalidade", () => {
    expect(jobs.find((j) => j.title.startsWith("Estágio em Rotina"))?.modality).toBe("presencial");
    expect(jobs.find((j) => j.title.startsWith("Estágio Superior"))?.modality).toBe("hibrido");
    expect(jobs.find((j) => j.title.includes("Home Office"))?.modality).toBe("remoto");
  });

  it("remove parâmetros de rastreamento da URL", () => {
    for (const job of jobs) expect(job.url).not.toContain("?");
  });

  it("tira o HTML do resumo", () => {
    for (const job of jobs) expect(job.summary).not.toMatch(/<[a-z]/i);
  });

  it("aceita vaga sem cidade, empresa e descrição", () => {
    const [job] = normalizeGupy({ data: [{ id: 1, name: "Estágio em TI", jobUrl: "https://x.gupy.io/job/1" }] });
    expect(job).toMatchObject({ city: null, company: "Empresa não informada", summary: "", publishedAt: null });
  });
});
