import { DEFAULTS, type Inputs } from "./simulator.ts";

const OPTIONS: Partial<Record<keyof Inputs, string[]>> = {
  modo: ["gordo", "magro"],
  unid: ["arroba", "kg", "cab"],
};

/**
 * Lê dados guardados (no aparelho ou no banco), aceitando só o que o simulador conhece.
 * JSON grava campo vazio (NaN) como null; aqui ele volta a ser vazio.
 */
export function parseInputs(data: unknown): Inputs {
  const inputs: Record<string, unknown> = { ...DEFAULTS };
  for (const [name, value] of Object.entries(data ?? {})) {
    if (!Object.hasOwn(DEFAULTS, name)) continue;
    const key = name as keyof Inputs;
    const expected = typeof DEFAULTS[key];
    if (expected === "number") {
      if (value === null) inputs[key] = NaN;
      else if (typeof value === "number" && Math.abs(value) <= 1e9) inputs[key] = value;
    } else if (typeof value === expected) {
      if (OPTIONS[key] && !OPTIONS[key].includes(value as string)) continue;
      inputs[key] = typeof value === "string" ? value.slice(0, 60) : value;
    }
  }
  return inputs as Inputs;
}
