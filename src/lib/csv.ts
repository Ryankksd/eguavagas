/** Geração de CSV (planilha). Função pura, testada em csv.test.ts. */

/**
 * Escapa um valor para CSV: se tiver vírgula, aspas ou quebra de linha, vai
 * entre aspas (e aspas internas viram ""). Também neutraliza "injeção de
 * fórmula": um texto começando com = + - @ poderia virar fórmula no Excel.
 */
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let text = value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  const lines = [headers, ...rows].map((row) => row.map(csvCell).join(","));
  // O ﻿ (BOM) faz o Excel abrir os acentos corretamente.
  return `﻿${lines.join("\r\n")}\r\n`;
}
