/** Formatação de datas no fuso de Brasília, para todo o app falar a mesma "hora". */

export const TIME_ZONE = "America/Sao_Paulo";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", { timeZone: TIME_ZONE, day: "2-digit", month: "short" });
const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  timeZone: TIME_ZONE,
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDate(date: Date | null | undefined): string {
  return date ? dateFormatter.format(date) : "—";
}

export function formatDateTime(date: Date | null | undefined): string {
  return date ? dateTimeFormatter.format(date) : "—";
}

/** "há 3 horas", "há 2 dias"... */
export function timeAgo(date: Date, now = new Date()): string {
  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return "agora mesmo";
}

/**
 * Início do dia de hoje em Brasília, como Date (UTC).
 * Brasília não tem horário de verão desde 2019: é sempre UTC-3.
 */
export function startOfTodayInBrazil(now = new Date()): Date {
  const brazil = new Date(now.getTime() - 3 * 60 * 60 * 1000);
  return new Date(Date.UTC(brazil.getUTCFullYear(), brazil.getUTCMonth(), brazil.getUTCDate(), 3));
}

/** Date -> valor para <input type="datetime-local"> no horário de Brasília. */
export function toDateTimeLocalValue(date: Date | null | undefined): string {
  if (!date) return "";
  return new Date(date.getTime() - 3 * 60 * 60 * 1000).toISOString().slice(0, 16);
}

/** Valor de <input type="datetime-local"> (horário de Brasília) -> Date. */
export function fromDateTimeLocalValue(value: string): Date | null {
  if (!value) return null;
  const date = new Date(`${value}:00-03:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}
