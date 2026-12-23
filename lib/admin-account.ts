// A conta do administrador: e-mail e senha vêm da env. O banco guarda só o registro,
// sem senha, porque a sessão de login precisa apontar para um usuário.
import { env } from "cloudflare:workers";
import { and, eq, sql } from "drizzle-orm";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";
import { account, session, user } from "@/db/schema";
import { PASSWORD_FROM_ENV } from "./admin-rules";

export const adminEmail = () => env.ADMIN_EMAIL.trim().toLowerCase();

export const isAdminEmail = (email: string) => email.trim().toLowerCase() === adminEmail();

/** Cria o que faltar antes do login. Uma senha antiga no banco é apagada e as sessões dela caem. */
export async function ensureAdminAccount(db: NeonHttpDatabase<Record<string, unknown>>) {
  const email = adminEmail();
  await db.insert(user).values({ id: crypto.randomUUID(), name: "Administrador", email }).onConflictDoNothing();
  const [{ id }] = await db.select({ id: user.id }).from(user).where(eq(sql`lower(${user.email})`, email));

  const credential = and(eq(account.userId, id), eq(account.providerId, "credential"));
  const [found] = await db.select({ password: account.password }).from(account).where(credential);
  if (found?.password === PASSWORD_FROM_ENV) return;
  if (!found) {
    await db.insert(account).values({
      id: crypto.randomUUID(),
      accountId: id,
      providerId: "credential",
      userId: id,
      password: PASSWORD_FROM_ENV,
    });
    return;
  }
  await db.batch([
    db.update(account).set({ password: PASSWORD_FROM_ENV, updatedAt: new Date() }).where(credential),
    db.delete(session).where(eq(session.userId, id)),
  ]);
}
