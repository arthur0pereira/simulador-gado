import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanError, matchesAdminPassword, parseNewClient, temporaryPassword } from "../lib/admin-rules.ts";
import { parsePrice, parseSettings } from "../lib/payment-rules.ts";

test("senha provisória tem o tamanho pedido e não usa caracteres confusos", () => {
  const passwords = Array.from({ length: 200 }, () => temporaryPassword());
  for (const password of passwords) assert.match(password, /^[a-km-zA-HJ-NP-Z2-9]{12}$/);
  assert.equal(new Set(passwords).size, passwords.length);
});

test("novo cliente: normaliza o e-mail e recusa dados incompletos", () => {
  assert.deepEqual(parseNewClient({ name: " Ana ", email: " Ana@Exemplo.com " }), { name: "Ana", email: "ana@exemplo.com" });
  for (const body of [null, {}, { name: "", email: "a@b.co" }, { name: "Ana", email: "ana" }, { name: 1, email: "a@b.co" }]) {
    assert.equal(parseNewClient(body), null);
  }
});

test("erro registrado não leva parâmetros do endereço e tem tamanho limitado", () => {
  const entry = cleanError({ message: "x".repeat(900), path: "/entrar?email=a@b.co#token" });
  assert.equal(entry?.message.length, 500);
  assert.equal(entry?.path, "/entrar");
  assert.equal(cleanError({ message: "   " }), null);
});

test("erro registrado não leva os valores da consulta nem bytes nulos", () => {
  const message = "Failed query: select 1\nparams: segredo,a@b.co";
  const entry = cleanError({ message, stack: `Error: ${message}\n    at consulta (db.js:1)` });
  assert.equal(entry?.message, "Failed query: select 1");
  assert.equal(entry?.stack, "Error: Failed query: select 1\n    at consulta (db.js:1)");
  assert.equal(cleanError({ message: "a\0b" })?.message, "ab");
});

test("senha do administrador: só a da env, e nenhuma se ela faltar ou for curta", async () => {
  assert.equal(await matchesAdminPassword("senha-longa-1", "senha-longa-1"), true);
  assert.equal(await matchesAdminPassword("senha-longa-2", "senha-longa-1"), false);
  assert.equal(await matchesAdminPassword("", undefined), false);
  assert.equal(await matchesAdminPassword("curta", "curta"), false);
});

test("preço: aceita o formato brasileiro e recusa o resto", () => {
  assert.equal(parsePrice("47,90"), 4790);
  assert.equal(parsePrice("R$ 1.234,5"), 123450);
  assert.equal(parsePrice("50"), 5000);
  for (const value of ["47.90", "0,99", "-5", "", "abc", 4790]) assert.equal(parsePrice(value), null);
  assert.deepEqual(parseSettings({ price: "47,90", handle: " $minha-tag " }), { priceCents: 4790, infinitepayHandle: "minha-tag" });
  assert.equal(parseSettings({ price: "47,90", handle: "a b" }), null);
});
