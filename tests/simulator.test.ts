import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { DEFAULTS, minDailyGain, priceSteps, salePrice, simulate, warnings, type Inputs } from "../lib/simulator.ts";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8").replace(/\r/g, "");
const between = (a: string, b: string) => html.slice(html.indexOf(a), html.indexOf(b));

// Executa as funções do próprio index.html, para servir de gabarito.
const original = new Function(
  "S",
  "const num=k=>{const v=parseFloat(S[k]);return isNaN(v)?0:v};" +
    between("function ph(", "const row=(a,b)") +
    between("function gmdMin(", "function calc(){") +
    "return {sim, gmdMin};",
) as (s: Inputs) => { sim: (p: number, k?: number) => unknown; gmdMin: (p: number) => number | null };

/** Gerador pseudoaleatório com semente fixa: o teste é sempre o mesmo. */
let seed = 42;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)];

function randomInputs(): Inputs {
  const s: Inputs = { ...DEFAULTS };
  for (const [key, value] of Object.entries(DEFAULTS)) {
    if (typeof value !== "number") continue;
    const factor = pick([0.5, 0.8, 1, 1, 1.2, 1.7]) * (0.9 + random() * 0.2);
    (s as Record<string, unknown>)[key] = random() < 0.04 ? pick([0, NaN]) : value * factor;
  }
  s.modo = pick(["gordo", "magro"]);
  s.unid = pick(["arroba", "kg", "cab"]);
  s.eng = pick([true, false]);
  return s;
}

test("os valores iniciais são os mesmos do index.html", () => {
  const list = new Function(between("const G=[", "const KEY=") + "return [...G.flatMap(g=>g[1]),...E];")() as unknown[][];
  assert.deepEqual({ eng: true, ...Object.fromEntries(list.map((f) => [f[0], f[3]])) }, DEFAULTS);
});

test("com os valores de exemplo, dá lucro mas perde para o CDI", () => {
  const r = simulate(DEFAULTS, salePrice(DEFAULTS));
  assert.equal(r.lucro.toFixed(2), "345.86");
  assert.equal(r.eq.toFixed(2), "363.73");
  assert.ok(r.lcdi < 0);
});

test("o cálculo é idêntico ao original em 2000 cenários", () => {
  for (let i = 0; i < 2000; i++) {
    const s = i === 0 ? DEFAULTS : randomInputs();
    const price = salePrice(s);
    const o = original(s);
    for (const k of [1, 0.7, 1.4]) assert.deepEqual(simulate(s, price, k), o.sim(price, k), JSON.stringify(s));
    assert.deepEqual(minDailyGain(s, price), o.gmdMin(price), JSON.stringify(s));
  }
});

test("avisos e tabela de preços", () => {
  assert.deepEqual(warnings(DEFAULTS), []);
  assert.equal(warnings({ ...DEFAULTS, pfim: 150 }).length, 2);
  assert.deepEqual(priceSteps(DEFAULTS), [350, 370, 390, 410, 430]);
  assert.deepEqual(priceSteps({ ...DEFAULTS, modo: "magro", unid: "kg", pmagro: 1 }), [1, 2, 3]);
});
