// Simulações salvas. Toda consulta filtra pelo dono: ninguém alcança a de outra conta.
import { and, count, desc, eq } from "drizzle-orm";
import { simulation } from "@/db/schema";
import { getDb } from "./db";
import { parseInputs } from "./inputs";
import type { Inputs } from "./simulator";

export const MAX_SIMULATIONS = 200;

const owned = (userId: string, id: string) => and(eq(simulation.id, id), eq(simulation.userId, userId));

export function listSimulations(userId: string) {
  return getDb().select().from(simulation).where(eq(simulation.userId, userId)).orderBy(desc(simulation.updatedAt));
}

export async function findSimulation(userId: string, id: string) {
  const [row] = await getDb().select().from(simulation).where(owned(userId, id));
  return row;
}

/** Devolve null quando a conta já está no limite. */
export async function createSimulation(userId: string, name: string, inputs: Inputs) {
  const db = getDb();
  const [{ total }] = await db.select({ total: count() }).from(simulation).where(eq(simulation.userId, userId));
  if (total >= MAX_SIMULATIONS) return null;
  const id = crypto.randomUUID();
  await db.insert(simulation).values({ id, userId, name, inputs });
  return id;
}

export async function updateSimulation(userId: string, id: string, name: string, inputs: Inputs) {
  const rows = await getDb()
    .update(simulation)
    .set({ name, inputs, updatedAt: new Date() })
    .where(owned(userId, id))
    .returning({ id: simulation.id });
  return rows.length > 0;
}

export async function deleteSimulation(userId: string, id: string) {
  const rows = await getDb().delete(simulation).where(owned(userId, id)).returning({ id: simulation.id });
  return rows.length > 0;
}

/** Corpo de um pedido para salvar, ou null se não serve. */
export async function readSimulation(request: Request) {
  const body = (await request.json().catch(() => null)) as { name?: unknown; inputs?: unknown } | null;
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 60) : "";
  if (!name || !body?.inputs || typeof body.inputs !== "object") return null;
  return { name, inputs: parseInputs(body.inputs) };
}
