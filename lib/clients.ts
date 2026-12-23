// Operações do painel sobre clientes. Quem chama já conferiu que é o administrador.
import { and, count, desc, eq, gte, ilike, ne, or, sql } from "drizzle-orm";
import { account, session, simulation, user } from "@/db/schema";
import { adminEmail } from "./admin-account";
import { temporaryPassword } from "./admin-rules";
import { getAuth } from "./auth";
import { getDb } from "./db";
import { unseenErrors } from "./errors";

export const LIST_LIMIT = 100;

// o administrador não é cliente: fica fora das listas e não pode ser bloqueado
const notAdmin = () => ne(sql`lower(${user.email})`, adminEmail());

const columns = {
  id: user.id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
  lastAccessAt: user.lastAccessAt,
  blockedAt: user.blockedAt,
};

export function listClients(search = "", since?: Date) {
  // % e _ são curingas do LIKE
  const term = `%${search.replaceAll("\0", "").trim().replace(/[\\%_]/g, "\\$&")}%`;
  return getDb()
    .select({ ...columns, simulations: count(simulation.id) })
    .from(user)
    .leftJoin(simulation, eq(simulation.userId, user.id))
    .where(and(notAdmin(), or(ilike(user.name, term), ilike(user.email, term)), since && gte(user.createdAt, since)))
    .groupBy(user.id)
    .orderBy(desc(user.createdAt))
    .limit(LIST_LIMIT);
}

export async function findClient(id: string) {
  const [client] = await getDb().select(columns).from(user).where(and(eq(user.id, id), notAdmin()));
  return client;
}

/** Números da visão geral a partir da data dada; sem data, contam tudo. */
export async function stats(since?: Date) {
  const [clients, errors] = await Promise.all([
    getDb().$count(user, and(notAdmin(), since && gte(user.createdAt, since))),
    unseenErrors(since),
  ]);
  return { clients, errors };
}

/** Cria a conta direto no banco, porque o cadastro público está fechado. Devolve null se o e-mail já existe. */
export async function createClient(name: string, email: string) {
  const db = getDb();
  if (await db.$count(user, eq(sql`lower(${user.email})`, email))) return null;
  const password = temporaryPassword();
  const hash = await (await getAuth().$context).password.hash(password);
  const id = crypto.randomUUID();
  await db.batch([
    db.insert(user).values({ id, name, email }),
    db.insert(account).values({ id: crypto.randomUUID(), accountId: id, providerId: "credential", userId: id, password: hash }),
  ]);
  return { id, password };
}

/** Bloquear também encerra as sessões abertas. */
export async function setBlocked(id: string, blocked: boolean) {
  const db = getDb();
  const update = db.update(user).set({ blockedAt: blocked ? new Date() : null, updatedAt: new Date() }).where(eq(user.id, id));
  if (blocked) await db.batch([update, db.delete(session).where(eq(session.userId, id))]);
  else await update;
}

/** Troca a senha por uma provisória e encerra as sessões abertas. */
export async function resetPassword(id: string) {
  const db = getDb();
  const password = temporaryPassword();
  const hash = await (await getAuth().$context).password.hash(password);
  const credential = and(eq(account.userId, id), eq(account.providerId, "credential"));
  const [updated] = await db.batch([
    db.update(account).set({ password: hash, updatedAt: new Date() }).where(credential).returning({ id: account.id }),
    db.delete(session).where(eq(session.userId, id)),
  ]);
  return updated.length ? password : null;
}
