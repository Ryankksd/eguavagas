import { describe, expect, it } from "vitest";
import { type MatchableJob, type MatchFilters, matchesFilters } from "./matching";

const job = (overrides: Partial<MatchableJob> = {}): MatchableJob => ({
  source: "gupy",
  title: "Estágio em Suporte de TI",
  summary: "Atendimento a usuários e redes.",
  city: "Ananindeua",
  modality: "presencial",
  level: "estagio",
  ...overrides,
});

const NO_FILTERS: MatchFilters = {
  keywords: [],
  excludedKeywords: [],
  levels: [],
  modalities: [],
  cities: [],
  sources: [],
};

const filters = (overrides: Partial<MatchFilters> = {}): MatchFilters => ({ ...NO_FILTERS, ...overrides });

describe("matchesFilters", () => {
  it("filtros vazios aceitam qualquer vaga", () => {
    expect(matchesFilters(job(), NO_FILTERS)).toBe(true);
  });

  describe("palavras-chave", () => {
    it("aceita se UMA palavra aparecer no título", () => {
      expect(matchesFilters(job(), filters({ keywords: ["desenvolvedor", "suporte"] }))).toBe(true);
    });

    it("procura também no resumo", () => {
      expect(matchesFilters(job(), filters({ keywords: ["redes"] }))).toBe(true);
    });

    it("ignora acentos e maiúsculas", () => {
      expect(matchesFilters(job(), filters({ keywords: ["ESTAGIO"] }))).toBe(true);
    });

    it("compara palavra inteira: 'ti' não casa com 'atividades'", () => {
      const vaga = job({ title: "Assistente de atividades", summary: "" });
      expect(matchesFilters(vaga, filters({ keywords: ["ti"] }))).toBe(false);
      expect(matchesFilters(job(), filters({ keywords: ["ti"] }))).toBe(true);
    });

    it("recusa quando nenhuma palavra aparece", () => {
      expect(matchesFilters(job(), filters({ keywords: ["designer"] }))).toBe(false);
    });
  });

  describe("palavras a excluir", () => {
    it("recusa se aparecer no título", () => {
      const vaga = job({ title: "Desenvolvedor Sênior" });
      expect(matchesFilters(vaga, filters({ excludedKeywords: ["senior"] }))).toBe(false);
    });

    it("não olha o resumo (evita falso positivo)", () => {
      const vaga = job({ summary: "Você terá mentoria de um sênior." });
      expect(matchesFilters(vaga, filters({ excludedKeywords: ["sênior"] }))).toBe(true);
    });
  });

  it("filtra por nível e recusa nível desconhecido quando há filtro", () => {
    expect(matchesFilters(job({ level: "junior" }), filters({ levels: ["estagio"] }))).toBe(false);
    expect(matchesFilters(job({ level: "outro" }), filters({ levels: ["estagio", "junior"] }))).toBe(false);
    expect(matchesFilters(job({ level: "junior" }), filters({ levels: ["estagio", "junior"] }))).toBe(true);
  });

  it("filtra por fonte", () => {
    expect(matchesFilters(job({ source: "github" }), filters({ sources: ["gupy"] }))).toBe(false);
  });

  describe("modalidade e cidade", () => {
    const belem = filters({ cities: ["Belém", "Ananindeua"] });

    it("vaga remota passa sempre, mesmo fora das cidades", () => {
      expect(matchesFilters(job({ modality: "remoto", city: "São Paulo" }), belem)).toBe(true);
      expect(matchesFilters(job({ modality: "remoto", city: null }), belem)).toBe(true);
    });

    it("presencial/híbrida precisa estar numa cidade aceita", () => {
      expect(matchesFilters(job({ city: "Ananindeua" }), belem)).toBe(true);
      expect(matchesFilters(job({ modality: "hibrido", city: "belem" }), belem)).toBe(true);
      expect(matchesFilters(job({ city: "São Paulo" }), belem)).toBe(false);
      expect(matchesFilters(job({ city: null }), belem)).toBe(false);
    });

    it("sem modalidade informada é tratada como presencial", () => {
      expect(matchesFilters(job({ modality: null }), filters({ modalities: ["remoto"] }))).toBe(false);
      expect(matchesFilters(job({ modality: null }), filters({ modalities: ["presencial"] }))).toBe(true);
    });

    it("respeita as modalidades escolhidas", () => {
      expect(matchesFilters(job({ modality: "remoto" }), filters({ modalities: ["presencial"] }))).toBe(false);
    });
  });
});
