import assert from "node:assert/strict";
import { test } from "node:test";
import { checkedPayment, claimProblem, linkRequest, linkUrl, parseCheckout, parseReceipt } from "../lib/checkout-rules.ts";

const orderId = "3f2b1c9a-7d4e-4a1b-9c2d-8e5f6a7b8c9d";

test("e-mail da compra", () => {
  assert.equal(parseCheckout({ email: " Ana@B.co " }), "ana@b.co");
  for (const body of [null, {}, { email: "ana" }, { email: 1 }]) assert.equal(parseCheckout(body), null);
});

test("recibo do webhook e da volta ao site", () => {
  const expected = { orderId, transaction: "t-1", slug: "abc123" };
  assert.deepEqual(parseReceipt({ order_nsu: orderId, transaction_nsu: "t-1", invoice_slug: "abc123" }), expected);
  assert.deepEqual(parseReceipt({ order_nsu: orderId, transaction_nsu: "t-1", slug: "abc123" }), expected);
  assert.equal(parseReceipt({ order_nsu: orderId, slug: "abc123" }), null);
  assert.equal(parseReceipt({ order_nsu: "1", transaction_nsu: "t-1", slug: "abc123" }), null);
});

test("cobrança: webhook só quando o site é https", () => {
  const order = { handle: "loja", orderId, email: "a@b.co", amountCents: 4790, webhookSecret: "s&1", hasApiKey: false };
  // sem a chave, `options` faria a InfinitePay recusar o link
  assert.equal("options" in linkRequest({ ...order, siteUrl: "https://x.com.br" }), false);
  assert.deepEqual(linkRequest({ ...order, hasApiKey: true, siteUrl: "https://x.com.br" }).options, {
    require_delivery_address: false,
    assured_installments: 0,
  });
  const published = linkRequest({ ...order, siteUrl: "https://x.com.br/" });
  assert.equal(published.redirect_url, "https://x.com.br/pagamento");
  assert.equal(published.webhook_url, "https://x.com.br/api/checkout/webhook?key=s%261");
  assert.equal(published.items[0].price, 4790);
  assert.equal("webhook_url" in linkRequest({ ...order, siteUrl: "http://localhost:3000" }), false);
  assert.equal(linkUrl({ url: "https://pagar.example/x" }), "https://pagar.example/x");
  assert.equal(linkUrl({ url: "javascript:alert(1)" }), null);
});

test("confirmação: exige pago e o valor do pedido", () => {
  const paid = { success: true, paid: true, amount: 4790, paid_amount: 4990, capture_method: "credit_card" };
  assert.deepEqual(checkedPayment(paid, 4790), { method: "card" });
  assert.deepEqual(checkedPayment({ ...paid, capture_method: "pix" }, 4790), { method: "pix" });
  assert.equal(checkedPayment({ ...paid, paid: false }, 4790), null);
  assert.equal(checkedPayment({ ...paid, success: false }, 4790), null);
  assert.equal(checkedPayment({ ...paid, amount: 100 }, 4790), null);
  assert.equal(checkedPayment(null, 4790), null);
});

test("cadastro: só com pagamento aprovado, sem uso e com o mesmo e-mail", () => {
  const order = { email: "a@b.co", status: "paid" as const, userId: null };
  assert.equal(claimProblem(order, "A@b.co"), null);
  assert.ok(claimProblem(undefined, "a@b.co"));
  assert.ok(claimProblem({ ...order, status: "pending" }, "a@b.co"));
  assert.ok(claimProblem({ ...order, status: "refunded" }, "a@b.co"));
  assert.ok(claimProblem({ ...order, userId: "u1" }, "a@b.co"));
  assert.ok(claimProblem(order, "outro@b.co"));
});
