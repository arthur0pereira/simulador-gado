// Redefinição de senha pelo próprio usuário. O Better Auth gera o código; aqui decidimos para quem o link vai.
import { env } from "cloudflare:workers";
import { and, eq, gt, like } from "drizzle-orm";
import { user, verification } from "@/db/schema";
import { isAdminEmail } from "./admin-account";
import { MAX_RESET_LINKS } from "./auth-rules";
import { getDb } from "./db";
import { sendResetEmail } from "./email";

/** Como o Better Auth grava cada código na tabela verification (o valor é o id do usuário). */
export const resetIdentifier = (token: string) => `reset-password:${token}`;

const linksOf = (userId: string) => and(eq(verification.value, userId), like(verification.identifier, resetIdentifier("%")));

export async function sendResetLink(account: { id: string; email: string }, token: string) {
  const db = getDb();
  const [found] = await db.select({ blockedAt: user.blockedAt }).from(user).where(eq(user.id, account.id));
  const live = await db.$count(verification, and(linksOf(account.id), gt(verification.expiresAt, new Date())));
  // a senha do administrador vem da env, e quem está bloqueado não troca de senha
  if (isAdminEmail(account.email) || found?.blockedAt || live > MAX_RESET_LINKS) {
    await db.delete(verification).where(eq(verification.identifier, resetIdentifier(token)));
    return;
  }
  await sendResetEmail(account.email, `${env.BETTER_AUTH_URL.replace(/\/+$/, "")}/redefinir-senha?token=${token}`);
}

export async function dropResetLinks(userId: string) {
  await getDb().delete(verification).where(linksOf(userId));
}
