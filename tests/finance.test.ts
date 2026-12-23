import assert from "node:assert/strict";
import { test } from "node:test";
import { financeStart, summarizeFinance, type FinanceSale } from "../lib/finance-rules.ts";

const now = new Date("2027-01-20T12:00:00-03:00");
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000);
const sale = (days: number, extra: Partial<FinanceSale> = {}): FinanceSale => ({
  status: "paid",
  amountCents: 4790,
  method: "pix",
  createdAt: daysAgo(days),
  paidAt: daysAgo(days),
  affiliateId: null,
  commissionCents: 0,
  payoutId: null,
  ...extra,
});
const fromAffiliate = { affiliateId: "a", commissionCents: 958 };

test("sobra desconta taxa do cartão e comissão", () => {
  const result = summarizeFinance([sale(1), sale(2, { method: "card", ...fromAffiliate })], "tudo", now);
  assert.equal(result.received.cents, 9580);
  assert.equal(result.fees, 201);
  assert.equal(result.net, 9580 - 201 - 958);
  assert.deepEqual(result.direct, { cents: 4790, sales: 1 });
});

test("o que se deve a afiliados ignora o período; aguardando e reembolso não contam como recebido", () => {
  const result = summarizeFinance(
    [
      sale(40, fromAffiliate),
      sale(2, fromAffiliate),
      sale(1, { status: "pending", paidAt: null }),
      sale(1, { status: "refunded", ...fromAffiliate }),
    ],
    "7",
    now,
  );
  assert.deepEqual(result.owed, { due: 958, releasing: 958 });
  assert.equal(result.dueBy.get("a"), 958);
  assert.equal(result.nextRelease?.getTime(), daysAgo(-5).getTime());
  assert.equal(result.received.cents, 4790);
  assert.equal(result.pending.sales, 1);
  assert.equal(result.refunded.cents, 4790);
});

test("barras: uma por dia no período, por mês em Tudo, nenhuma em Hoje; a soma bate com o recebido", () => {
  const sales = [sale(0), sale(6), sale(7)];
  const week = summarizeFinance(sales, "7", now);
  assert.equal(week.bars.length, 7);
  assert.equal(week.bars.reduce((sum, bar) => sum + bar.cents, 0), week.received.cents);
  assert.equal(week.received.sales, 2);
  const all = summarizeFinance(sales, "tudo", now);
  assert.equal(all.bars.length, 12);
  assert.equal(all.bars.at(-1)!.key, "2027-01");
  assert.equal(all.bars.at(-1)!.sales, 3);
  assert.equal(summarizeFinance(sales, "hoje", now).bars.length, 0);
  assert.equal(financeStart("hoje", now)!.toISOString(), "2027-01-20T03:00:00.000Z");
});
