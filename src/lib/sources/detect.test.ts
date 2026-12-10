import { describe, expect, it } from "vitest";
import { detectLevel, detectModality } from "./detect";

describe("detectLevel", () => {
  it.each([
    ["Estágio em Desenvolvimento", "estagio"],
    ["Estagiário de Suporte", "estagio"],
    ["Software Engineering Intern", "estagio"],
    ["Programa Trainee 2027", "trainee"],
    ["Desenvolvedor Júnior", "junior"],
    ["Dev Jr. Front-end", "junior"],
    ["Junior QA Engineer", "junior"],
    ["Desenvolvedor Pleno", "outro"],
    ["Senior Backend Engineer", "outro"],
    ["Analista de Sistemas", "outro"],
  ])("%s -> %s", (title, expected) => {
    expect(detectLevel(title)).toBe(expected);
  });

  it("sênior vence júnior quando aparecem os dois", () => {
    expect(detectLevel("Dev Sênior (mentor de júniores)")).toBe("outro");
  });

  it("não confunde PL/SQL com pleno", () => {
    expect(detectLevel("Desenvolvedor Júnior PL/SQL")).toBe("junior");
  });
});

describe("detectModality", () => {
  it.each([
    ["[Remoto] Dev Júnior", "remoto"],
    ["Home Office - Suporte", "remoto"],
    ["Fully remote", "remoto"],
    ["Recife - Híbrido", "hibrido"],
    ["Hybrid role", "hibrido"],
    ["Presencial em Belém", "presencial"],
    ["Alocado no cliente", "presencial"],
    ["Desenvolvedor Júnior", null],
  ])("%s -> %s", (text, expected) => {
    expect(detectModality(text)).toBe(expected);
  });
});
