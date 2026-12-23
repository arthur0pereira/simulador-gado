import assert from "node:assert/strict";
import { test } from "node:test";
import { parseInputs } from "../lib/inputs.ts";
import { createPdf } from "../lib/pdf.ts";
import { buildReport } from "../lib/report.ts";
import { DEFAULTS } from "../lib/simulator.ts";

test("o que foi salvo volta igual, inclusive campo vazio", () => {
  const inputs = { ...DEFAULTS, qtd: 30, gmd2: NaN, modo: "magro" as const };
  assert.deepEqual(parseInputs(JSON.parse(JSON.stringify(inputs))), inputs);
});

test("dados estranhos são ignorados", () => {
  const data = JSON.parse('{"qtd":"100","modo":"x","__proto__":{"a":1},"constructor":1,"valor":1e99}');
  assert.deepEqual(parseInputs(data), DEFAULTS);
  assert.equal(parseInputs({ prod1: "a".repeat(500) }).prod1.length, 60);
  assert.deepEqual(parseInputs(null), DEFAULTS);
});

test("o PDF traz o resultado da simulação", () => {
  const report = buildReport(DEFAULTS);
  assert.match(report.total, /^R\$\s34\.5\d\d,\d\d$/);
  const pdf = createPdf("Lote de teste", DEFAULTS).output();
  assert.ok(pdf.startsWith("%PDF"));
  assert.ok(pdf.includes("Lote de teste"));
});
