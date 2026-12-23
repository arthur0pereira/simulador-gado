import assert from "node:assert/strict";
import { test } from "node:test";
import {
  affiliateCode,
  attribute,
  commissionFor,
  isAffiliateCode,
  isBot,
  parseNewAffiliate,
  parseRate,
  saleState,
  summarize,
  type Sale,
} from "../lib/affiliate-rules.ts";

const now = new Date("2027-01-20T12:00:00Z");
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000);
const sale = (extra: Partial<Sale> = {}): Sale => ({
  status: "paid",
  commissionCents: 958,
  paidAt: daysAgo(10),
  payoutId: null,
  ...extra,
});

test("código do link: seis caracteres sem letras confusas", () => {
  for (let i = 0; i < 200; i++) assert.equal(isAffiliateCode(affiliateCode()), true);
  for (const value of ["abc", "abcdefg", "abcde0", "ABCDEF", null]) assert.equal(isAffiliateCode(value), false);
});

test("percentual e comissão", () => {
  assert.equal(parseRate("20"), 2000);
  assert.equal(parseRate("12,5%"), 1250);
  assert.equal(parseRate("100"), 10000);
  for (const value of ["100,01", "-1", "12.5", "", 20]) assert.equal(parseRate(value), null);
  assert.equal(commissionFor(4790, 2000), 958);
});

test("cadastro: exige nome, e-mail e percentual válidos", () => {
  const data = parseNewAffiliate({ name: " Ana ", email: "ANA@b.co", rate: "20", pixKey: " chave " });
  assert.deepEqual(data, { name: "Ana", email: "ana@b.co", rateBps: 2000, phone: "", pixKey: "chave", notes: "" });
  assert.equal(parseNewAffiliate({ name: "Ana", email: "ana", rate: "20" }), null);
  assert.equal(parseNewAffiliate({ name: "Ana", email: "a@b.co", rate: "200" }), null);
});

test("comissão: a liberar por 7 dias, depois a pagar, e paga com o repasse", () => {
  assert.equal(saleState(sale({ paidAt: daysAgo(6) }), now), "releasing");
  assert.equal(saleState(sale({ paidAt: daysAgo(7) }), now), "due");
  assert.equal(saleState(sale({ payoutId: "r1" }), now), "paid");
  assert.equal(saleState(sale({ status: "refunded" }), now), "refunded");
  assert.equal(saleState(sale({ status: "pending", paidAt: null }), now), null);
  assert.deepEqual(
    summarize([sale(), sale({ paidAt: daysAgo(1) }), sale({ payoutId: "r1" }), sale({ status: "refunded" })], now),
    { sales: 3, releasing: 958, due: 958, paid: 958 },
  );
});

test("venda: sem comissão para afiliado pausado ou para a própria compra", () => {
  const affiliate = { id: "a1", email: "ana@b.co", rateBps: 2000, pausedAt: null };
  assert.deepEqual(attribute(affiliate, "cliente@b.co", 4790), { affiliateId: "a1", commissionCents: 958 });
  assert.equal(attribute(affiliate, " Ana@B.co ", 4790), null);
  assert.equal(attribute({ ...affiliate, pausedAt: now }, "cliente@b.co", 4790), null);
  assert.equal(attribute(undefined, "cliente@b.co", 4790), null);
});

test("robôs conhecidos não contam como clique", () => {
  for (const agent of ["", "Googlebot/2.1", "facebookexternalhit/1.1", "WhatsApp/2.23", "curl/8.1"]) {
    assert.equal(isBot(agent), true, agent);
  }
  assert.equal(isBot("Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36"), false);
});
