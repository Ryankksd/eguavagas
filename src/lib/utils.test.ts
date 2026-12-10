/**
 * Testes das funções utilitárias menores: texto, CSV, estatísticas do painel,
 * datas, listas dos filtros e segurança do redirecionamento pós-login.
 */
import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./auth/constants";
import { generateSessionToken, hashSessionToken } from "./auth/token";
import { csvCell, toCsv } from "./csv";
import { fromDateTimeLocalValue, startOfTodayInBrazil, toDateTimeLocalValue } from "./format";
import { computeStats } from "./stats";
import { containsWord, normalizeText, stripHtml, truncate } from "./text";
import { splitList } from "./validation/filters";

describe("texto", () => {
  it("normalizeText remove acentos e maiúsculas", () => {
    expect(normalizeText("  Estágio JÚNIOR  ")).toBe("estagio junior");
  });

  it("containsWord procura palavra inteira", () => {
    expect(containsWord("Suporte de TI", "ti")).toBe(true);
    expect(containsWord("Atividades", "ti")).toBe(false);
    expect(containsWord("Dev Front-end", "front")).toBe(true);
    expect(containsWord("Analista C++", "c++")).toBe(true);
  });

  it("stripHtml remove tags e entidades", () => {
    expect(stripHtml("<p>Olá&nbsp;<b>mundo</b> &amp; cia</p><script>x()</script>")).toBe("Olá mundo & cia");
  });

  it("truncate corta sem quebrar palavra", () => {
    expect(truncate("uma frase bem comprida aqui", 15)).toBe("uma frase bem…");
    expect(truncate("curta", 15)).toBe("curta");
  });
});

describe("csv", () => {
  it("escapa vírgulas, aspas e quebras de linha", () => {
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell('diz "oi"')).toBe('"diz ""oi"""');
    expect(csvCell(null)).toBe("");
  });

  it("neutraliza fórmulas do Excel", () => {
    expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
  });

  it("gera cabeçalho + linhas com BOM", () => {
    const csv = toCsv(["Empresa", "Cargo"], [["Açaí Tech", "Estágio"]]);
    expect(csv).toBe("﻿Empresa,Cargo\r\nAçaí Tech,Estágio\r\n");
  });
});

describe("computeStats", () => {
  const now = new Date("2026-12-10T12:00:00Z");
  const app = (stage: Parameters<typeof computeStats>[0][number]["stage"], nextStepAt: Date | null = null) => ({
    stage,
    nextStep: "Etapa",
    nextStepAt,
  });

  it("conta por etapa e calcula a taxa de resposta só entre as enviadas", () => {
    const stats = computeStats(
      [app("salva"), app("candidatei"), app("candidatei"), app("entrevista"), app("nao_rolou")],
      now,
    );
    expect(stats.total).toBe(5);
    expect(stats.applied).toBe(4);
    expect(stats.responseRate).toBe(50); // entrevista + não rolou = 2 de 4
    expect(stats.byStage.candidatei).toBe(2);
    expect(stats.interviews).toBe(1);
  });

  it("taxa 0 quando não há candidaturas enviadas", () => {
    expect(computeStats([app("salva")], now).responseRate).toBe(0);
  });

  it("lista próximos compromissos futuros em ordem", () => {
    const later = new Date("2026-12-20T12:00:00Z");
    const soon = new Date("2026-12-11T12:00:00Z");
    const past = new Date("2026-12-01T12:00:00Z");
    const stats = computeStats([app("entrevista", later), app("teste_tecnico", soon), app("entrevista", past)], now);
    expect(stats.upcoming.map((a) => a.nextStepAt)).toEqual([soon, later]);
  });
});

describe("datas (horário de Brasília)", () => {
  it("início do dia em Brasília", () => {
    // 01:30 UTC do dia 11 = 22:30 do dia 10 em Brasília
    expect(startOfTodayInBrazil(new Date("2026-12-11T01:30:00Z")).toISOString()).toBe("2026-12-10T03:00:00.000Z");
  });

  it("ida e volta do campo datetime-local", () => {
    const date = new Date("2026-12-12T17:30:00Z"); // 14:30 em Brasília
    expect(toDateTimeLocalValue(date)).toBe("2026-12-12T14:30");
    expect(fromDateTimeLocalValue("2026-12-12T14:30")?.toISOString()).toBe(date.toISOString());
    expect(fromDateTimeLocalValue("")).toBeNull();
  });
});

describe("splitList (campos de lista dos filtros)", () => {
  it("separa por vírgula/linha, limpa espaços e remove repetidos", () => {
    expect(splitList(" estágio, QA\nsuporte;  qa , ")).toEqual(["estágio", "QA", "suporte"]);
  });
});

describe("segurança", () => {
  it("safeRedirectPath só aceita caminhos internos", () => {
    expect(safeRedirectPath("/vagas?aba=salvas")).toBe("/vagas?aba=salvas");
    expect(safeRedirectPath("https://golpe.com")).toBe("/painel");
    expect(safeRedirectPath("//golpe.com")).toBe("/painel");
    expect(safeRedirectPath("/\\golpe.com")).toBe("/painel");
    expect(safeRedirectPath(undefined)).toBe("/painel");
  });

  it("token de sessão é aleatório e o hash é determinístico", async () => {
    const a = generateSessionToken();
    const b = generateSessionToken();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(43); // 32 bytes em base64url
    expect(await hashSessionToken(a)).toBe(await hashSessionToken(a));
    expect(await hashSessionToken(a)).toMatch(/^[0-9a-f]{64}$/);
  });
});
