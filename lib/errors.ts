// Registro de erros no banco. Gravar um erro nunca pode causar outro.
import { and, count, countDistinct, desc, eq, gt, gte, isNull, lt, lte, max, sql } from "drizzle-orm";
import { errorLog, user } from "@/db/schema";
import { cleanError } from "./admin-rules";
import { getDb } from "./db";

export type ErrorSource = "server" | "browser";

// o endereço que recebe erros do navegador é público: sem teto, encheria o banco
const BROWSER_PER_MINUTE = 30;
const KEEP_DAYS = 30;

export async function recordError(source: ErrorSource, raw: Parameters<typeof cleanError>[0], userId?: string) {
  try {
    const entry = cleanError(raw);
    if (!entry) return;
    const db = getDb();
    if (source === "browser") {
      const since = new Date(Date.now() - 60_000);
      const [{ total }] = await db
        .select({ total: count() })
        .from(errorLog)
        .where(and(eq(errorLog.source, "browser"), gt(errorLog.createdAt, since)));
      if (total >= BROWSER_PER_MINUTE) return;
    }
    await db.insert(errorLog).values({ id: crypto.randomUUID(), source, userId, ...entry });
  } catch (error) {
    console.error("Não foi possível registrar o erro", error);
  }
}

export function unseenErrors(since?: Date) {
  return getDb().$count(errorLog, and(isNull(errorLog.seenAt), since && gte(errorLog.createdAt, since)));
}

/** Marca como vistos os registros até a data do mais recente que apareceu na tela. */
export async function markErrorsSeen(until: Date) {
  await getDb()
    .update(errorLog)
    .set({ seenAt: new Date() })
    .where(and(isNull(errorLog.seenAt), lte(errorLog.createdAt, until)));
}

/** Erros iguais juntos, do mais recente para o mais antigo. Aproveita para apagar os antigos. */
export async function listErrors(onlyUnseen: boolean) {
  const db = getDb();
  await db.delete(errorLog).where(lt(errorLog.createdAt, new Date(Date.now() - KEEP_DAYS * 86_400_000)));
  const last = max(errorLog.createdAt);
  const unseen = sql<number>`count(*) filter (where ${errorLog.seenAt} is null)`.mapWith(Number);
  return db
    .select({
      source: errorLog.source,
      message: errorLog.message,
      path: errorLog.path,
      total: count(),
      unseen,
      users: countDistinct(errorLog.userId),
      last: last.mapWith(errorLog.createdAt),
      stack: sql<string>`(array_agg(${errorLog.stack} order by ${errorLog.createdAt} desc))[1]`,
      userAgent: sql<string>`(array_agg(${errorLog.userAgent} order by ${errorLog.createdAt} desc))[1]`,
      email: sql<string | null>`(array_agg(${user.email} order by ${errorLog.createdAt} desc))[1]`,
    })
    .from(errorLog)
    .leftJoin(user, eq(user.id, errorLog.userId))
    .groupBy(errorLog.source, errorLog.message, errorLog.path)
    .having(onlyUnseen ? gt(unseen, 0) : undefined)
    .orderBy(desc(last))
    .limit(100);
}

export async function resolveError(source: ErrorSource, message: string, path: string) {
  await getDb()
    .delete(errorLog)
    .where(and(eq(errorLog.source, source), eq(errorLog.message, message), eq(errorLog.path, path)));
}
