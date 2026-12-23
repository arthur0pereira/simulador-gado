import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePeriod, periodStart } from "../lib/period.ts";

test("hoje começa à meia-noite de Brasília, mesmo quando em UTC já é outro dia", () => {
  const now = new Date("2026-12-24T01:30:00Z"); // 22h30 do dia 23 em Brasília
  assert.equal(periodStart("hoje", now)?.toISOString(), "2026-12-23T03:00:00.000Z");
});

test("os outros períodos voltam a quantidade de dias, e tudo não tem início", () => {
  const now = new Date("2026-12-23T12:00:00Z");
  assert.equal(periodStart("7", now)?.toISOString(), "2026-12-16T12:00:00.000Z");
  assert.equal(periodStart("30", now)?.toISOString(), "2026-11-23T12:00:00.000Z");
  assert.equal(periodStart("tudo", now), undefined);
  assert.equal(parsePeriod("99"), "tudo");
  assert.equal(parsePeriod("15"), "15");
});
