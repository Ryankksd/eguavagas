import { describe, expect, it } from "vitest";
import greenhouseFixture from "./__fixtures__/greenhouse.json";
import leverFixture from "./__fixtures__/lever.json";
import { isBrazilianLocation, isRecent, parseBrazilLocation } from "./brazil";
import { type GreenhouseResponse, normalizeGreenhouse } from "./greenhouse";
import { type LeverPosting, normalizeLever } from "./lever";

// Respostas REAIS das APIs públicas (EBANX + C6 Bank no Greenhouse; CI&T + Neon no Lever).

describe("normalizeGreenhouse", () => {
  const ebanx = { board: "ebanx", name: "EBANX" };
  const jobs = normalizeGreenhouse(greenhouseFixture as GreenhouseResponse, ebanx);

  it("descarta vagas fora do Brasil", () => {
    expect(jobs.map((j) => j.title)).not.toContain("Business Development Manager");
    expect(jobs.some((j) => j.title.includes("Mid-Level Workplace"))).toBe(false);
  });

  it("mantém as vagas brasileiras com o formato padrão", () => {
    const job = jobs.find((j) => j.title === "AI Engineering Manager");
    expect(job).toMatchObject({
      source: "empresas",
      company: "EBANX",
      city: "Curitiba",
      modality: "presencial", // "Curitiba | On-site"
      level: "especialista",
    });
    expect(job?.externalId).toMatch(/^greenhouse:ebanx:\d+$/);
    expect(job?.publishedAt).toBeInstanceOf(Date);
  });

  it("detecta júnior e estágio pelo título", () => {
    expect(jobs.find((j) => j.title.startsWith("Analista de Analytics Júnior"))?.level).toBe("junior");
    expect(jobs.find((j) => j.title.includes("Pessoa Estagiária"))?.level).toBe("estagio");
  });

  it("empresa só-Brasil não passa pelo filtro de local", () => {
    const all = normalizeGreenhouse(greenhouseFixture as GreenhouseResponse, { ...ebanx, brazilOnly: true });
    expect(all).toHaveLength(greenhouseFixture.jobs.length);
  });
});

describe("normalizeLever", () => {
  const ciandt = { board: "ciandt", name: "CI&T" };
  const jobs = normalizeLever(leverFixture as LeverPosting[], ciandt);

  it("fica só com vagas do Brasil (country = BR)", () => {
    expect(jobs.length).toBe(leverFixture.filter((p) => p.country === "BR").length);
    expect(jobs.some((j) => j.title.includes("Contract UK"))).toBe(false);
  });

  it("limpa o código interno do título e usa workplaceType", () => {
    const job = jobs.find((j) => j.title === "Senior AI Engineer");
    expect(job).toMatchObject({ source: "empresas", company: "CI&T", modality: "remoto", level: "senior", city: null });
    expect(job?.externalId).toMatch(/^lever:ciandt:/);
  });

  it("gera resumo em texto puro", () => {
    for (const job of jobs) expect(job.summary.length).toBeLessThanOrEqual(500);
  });
});

describe("local no Brasil", () => {
  it.each([
    ["São Paulo, Brazil", true],
    ["Curitiba | On-site", true],
    ["Belo Horizonte, MG; São Paulo, SP", true],
    ["Brazil (São Paulo - Hybrid)", true],
    ["Remoto", true],
    ["Alfenas, Minas Gerais, Brasil", true],
    ["Cidade Pequena - PA", true],
    ["US (Remote)", false],
    ["London, UK", false],
    ["Mexico City, Mexico City, Mexico", false],
    ["Barcelona", false],
    [null, false],
  ])("%s -> %s", (location, expected) => {
    expect(isBrazilianLocation(location)).toBe(expected);
  });

  it.each([
    ["São Paulo, SP", { city: "São Paulo", state: "SP" }],
    ["Curitiba or São Paulo | On-site", { city: "Curitiba", state: null }],
    ["Brazil (São Paulo - Hybrid)", { city: "São Paulo", state: null }],
    ["Belo Horizonte, MG; São Paulo, SP", { city: "Belo Horizonte", state: "MG" }],
    ["Brazil", { city: null, state: null }],
    ["Remoto", { city: null, state: null }],
  ])("parseBrazilLocation(%s)", (location, expected) => {
    expect(parseBrazilLocation(location)).toEqual(expected);
  });

  it("isRecent descarta vagas antigas ou sem data", () => {
    const now = new Date("2026-12-10T12:00:00Z").getTime();
    expect(isRecent(new Date("2026-12-01T12:00:00Z"), now)).toBe(true);
    expect(isRecent(new Date("2023-09-13T12:00:00Z"), now)).toBe(false);
    expect(isRecent(null, now)).toBe(false);
  });
});
