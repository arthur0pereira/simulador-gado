// Contas do menu Financeiro, sem depender do servidor, para poderem ser testadas.
import { saleState, HOLD_DAYS, type Sale } from "./affiliate-rules.ts";
import { PERIODS, type PeriodKey } from "./period.ts";

/** Taxa da InfinitePay no cartão à vista, recebendo em 1 dia útil (PLANO.md). Pix não tem taxa. */
export const CARD_FEE_BPS = 420;

const DAY_MS = 86_400_000;
const MONTHS = 12;

export type FinanceSale = Sale & {
  amountCents: number;
  method: "pix" | "card" | null;
  createdAt: Date;
  affiliateId: string | null;
};

export type Bar = { key: string; label: string; cents: number; sales: number };

// o dia do calendário no Brasil, no formato 2026-12-23
const calendar = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });
const dayKey = (date: Date) => calendar.format(date);
// meio-dia evita que o fuso troque o dia ao somar ou formatar
const noon = (key: string) => new Date(`${key}T12:00:00-03:00`);
const dayLabel = (key: string) => `${key.slice(8, 10)}/${key.slice(5, 7)}`;

/** Dias inteiros, contando hoje: assim o total bate com a soma das barras. */
export function financeStart(period: PeriodKey, now = new Date()) {
  const { days } = PERIODS.find((item) => item.key === period)!;
  if (days === null) return undefined;
  return new Date(new Date(`${dayKey(now)}T00:00:00-03:00`).getTime() - (days - 1) * DAY_MS);
}

/** Uma barra por dia; em "Tudo", uma por mês (últimos 12). "Hoje" é um número só, sem gráfico. */
function emptyBars(period: PeriodKey, now: Date): Bar[] {
  const { days } = PERIODS.find((item) => item.key === period)!;
  const bar = (key: string, label: string) => ({ key, label, cents: 0, sales: 0 });
  if (days === 1) return [];
  if (days !== null) {
    return Array.from({ length: days }, (_, index) => {
      const key = dayKey(new Date(noon(dayKey(now)).getTime() - (days - 1 - index) * DAY_MS));
      return bar(key, dayLabel(key));
    });
  }
  const [year, month] = dayKey(now).split("-").map(Number);
  return Array.from({ length: MONTHS }, (_, index) => {
    const date = new Date(Date.UTC(year, month - MONTHS + index, 1));
    const key = date.toISOString().slice(0, 7);
    return bar(key, `${key.slice(5)}/${key.slice(2, 4)}`);
  });
}

export function summarizeFinance(sales: FinanceSale[], period: PeriodKey, now = new Date()) {
  const since = financeStart(period, now);
  const inPeriod = (date: Date) => !since || date >= since;
  const bars = emptyBars(period, now);
  const received = { cents: 0, sales: 0 };
  const pix = { cents: 0, sales: 0 };
  const card = { cents: 0, sales: 0 };
  const affiliates = { cents: 0, sales: 0 };
  const refunded = { cents: 0, sales: 0 };
  const pending = { cents: 0, sales: 0 };
  let fees = 0;
  let commissions = 0;
  // o que se deve a afiliados não depende do período escolhido
  const owed = { due: 0, releasing: 0 };
  const dueBy = new Map<string, number>();
  let nextRelease: Date | null = null;

  const add = (total: { cents: number; sales: number }, cents: number) => {
    total.cents += cents;
    total.sales++;
  };

  for (const sale of sales) {
    const state = saleState(sale, now);
    if (sale.affiliateId && sale.commissionCents > 0) {
      if (state === "due") {
        owed.due += sale.commissionCents;
        dueBy.set(sale.affiliateId, (dueBy.get(sale.affiliateId) ?? 0) + sale.commissionCents);
      }
      if (state === "releasing") {
        owed.releasing += sale.commissionCents;
        const release = new Date(sale.paidAt!.getTime() + HOLD_DAYS * DAY_MS);
        if (!nextRelease || release < nextRelease) nextRelease = release;
      }
    }

    const date = sale.paidAt ?? sale.createdAt;
    if (!inPeriod(date)) continue;
    if (sale.status === "pending") add(pending, sale.amountCents);
    if (sale.status === "refunded") add(refunded, sale.amountCents);
    if (sale.status !== "paid") continue;

    add(received, sale.amountCents);
    add(sale.method === "card" ? card : pix, sale.amountCents);
    if (sale.method === "card") fees += Math.round((sale.amountCents * CARD_FEE_BPS) / 10_000);
    if (sale.affiliateId) add(affiliates, sale.amountCents);
    commissions += sale.commissionCents;

    const key = dayKey(date).slice(0, period === "tudo" ? 7 : 10);
    const found = bars.find((item) => item.key === key);
    if (found) add(found, sale.amountCents);
  }

  return {
    bars,
    received,
    pix,
    card,
    affiliates,
    direct: { cents: received.cents - affiliates.cents, sales: received.sales - affiliates.sales },
    refunded,
    pending,
    fees,
    commissions,
    net: received.cents - fees - commissions,
    owed,
    dueBy,
    nextRelease: nextRelease as Date | null,
  };
}
