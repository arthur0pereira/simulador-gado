import assert from "node:assert/strict";
import { test } from "node:test";
import { attemptsLeft, emailProblem, nameProblem, passwordProblem } from "../lib/auth-rules.ts";

test("nome precisa ter letras e tamanho razoável", () => {
  for (const name of ["Ana", "João D'Ávila", "  Maria-José  "]) assert.equal(nameProblem(name), null);
  for (const name of ["", "    ", "🐂🐂", "A", "123", "a".repeat(81)]) assert.ok(nameProblem(name), name);
});

test("e-mail precisa de extensão depois do @", () => {
  assert.equal(emailProblem(" ana@exemplo.com.br "), null);
  for (const email of ["a@b", "abc", "a@@b.com", "a@b.c", "a@b..com"]) assert.ok(emailProblem(email), email);
});

test("senha nova: 8 caracteres, 2 números, 1 especial, sem contar espaços das pontas", () => {
  assert.equal(passwordProblem("boiada12!"), null);
  for (const password of ["        ", "  ab12!   ", "boiada1!", "boiada12", "12345678", "ç".repeat(40) + "12!", "a".repeat(70) + "12!"]) {
    assert.ok(passwordProblem(password), password);
  }
});

test("avisa só nas últimas 3 tentativas antes de travar", () => {
  assert.deepEqual([1, 6, 7, 9, 11, 17, 19].map(attemptsLeft), [null, null, 3, 1, null, 3, 1]);
});
