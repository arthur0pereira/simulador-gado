// Filtro de tempo da visão geral.
export const PERIODS = [
  { key: "hoje", label: "Hoje", days: 1 },
  { key: "7", label: "7 dias", days: 7 },
  { key: "15", label: "15 dias", days: 15 },
  { key: "30", label: "30 dias", days: 30 },
  { key: "tudo", label: "Tudo", days: null },
] as const;

export type PeriodKey = (typeof PERIODS)[number]["key"];

// o dia do calendário no Brasil, no formato 2026-12-23
const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });

/** Valor desconhecido na URL vale como "Tudo". */
export const parsePeriod = (value: unknown): PeriodKey => PERIODS.find((period) => period.key === value)?.key ?? "tudo";

/** Início do período, ou undefined para "Tudo". "Hoje" começa à meia-noite de Brasília (sem horário de verão). */
export function periodStart(key: PeriodKey, now = new Date()) {
  const { days } = PERIODS.find((period) => period.key === key)!;
  if (days === null) return undefined;
  if (key === "hoje") return new Date(`${day.format(now)}T00:00:00-03:00`);
  return new Date(now.getTime() - days * 86_400_000);
}
