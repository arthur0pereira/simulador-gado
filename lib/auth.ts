import { env, waitUntil } from "cloudflare:workers";
import { neon } from "@neondatabase/serverless";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "@/db/schema";
import { ensureAdminAccount, isAdminEmail } from "./admin-account";
import { attemptsLeft, emailProblem, MAX_RESET_LINKS, nameProblem, passwordProblem, RESET_LINK_MINUTES } from "./auth-rules";
import { claimOrder, findOrder } from "./checkout";
import { claimProblem } from "./checkout-rules";
import { recordError } from "./errors";
import { attemptState, clearAttempts, countAttempt, countResetRequest } from "./login-attempts";
import { passwordInDatabase } from "./password";
import { dropResetLinks, sendResetLink } from "./password-reset";

function createAuth() {
  const sql = neon(env.DATABASE_URL);
  const db = drizzle({ client: sql, schema });
  const touch = async ({ userId }: { userId: string }) => {
    await db.update(schema.user).set({ lastAccessAt: new Date() }).where(eq(schema.user.id, userId));
  };

  const attemptKey = (headers: Headers | undefined, email: string) =>
    `${headers?.get("cf-connecting-ip") ?? "sem-ip"}|${email.trim().toLowerCase()}`;
  const locked = (ms: number) =>
    new APIError("TOO_MANY_REQUESTS", { code: "LOGIN_LOCKED", message: "Too many attempts", retryAfter: Math.ceil(ms / 1000) });
  /** O que a tela de redefinição mostra: envios que sobram e segundos até o próximo. */
  const resetLimit = ({ failures, lockedMs }: { failures: number; lockedMs: number }) => ({
    remaining: Math.max(0, MAX_RESET_LINKS - failures),
    retryAfter: Math.ceil(lockedMs / 1000),
  });
  const refuse = (problem: string | null) => {
    if (problem) throw new APIError("BAD_REQUEST", { code: "INVALID_FIELD", message: problem });
  };
  const text = (value: unknown) => (typeof value === "string" ? value : "");

  return betterAuth({
    appName: "Simulador de Recria e Engorda",
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    database: drizzleAdapter(db, { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 72,
      password: passwordInDatabase(sql, () => env.ADMIN_PASSWORD),
      resetPasswordTokenExpiresIn: RESET_LINK_MINUTES * 60,
      // quem estava conectado com a senha antiga sai
      revokeSessionsOnPasswordReset: true,
      // em segundo plano: a resposta demora o mesmo tanto, exista a conta ou não
      sendResetPassword: async ({ user, token }) => waitUntil(sendResetLink(user, token)),
      // os outros links pedidos antes deixam de valer
      onPasswordReset: async ({ user }) => dropResetLinks(user.id),
    },
    hooks: {
      // roda depois do limite de tentativas
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === "/sign-up/email") {
          refuse(nameProblem(text(ctx.body?.name)) ?? emailProblem(text(ctx.body?.email)) ?? passwordProblem(text(ctx.body?.password)));
        }
        if (ctx.path === "/change-password" || ctx.path === "/reset-password") refuse(passwordProblem(text(ctx.body?.newPassword)));
        if (ctx.path === "/update-user" && ctx.body?.name !== undefined) refuse(nameProblem(text(ctx.body.name)));
        if (ctx.path === "/sign-in/email" && typeof ctx.body?.email === "string") {
          const wait = await countAttempt(sql, attemptKey(ctx.headers, ctx.body.email));
          if (wait) throw locked(wait);
          if (isAdminEmail(ctx.body.email)) await ensureAdminAccount(db);
        }
        // conta todo e-mail, exista a conta ou não, para a resposta não revelar quem tem uma
        if (ctx.path === "/request-password-reset" && typeof ctx.body?.email === "string") {
          const refused = await countResetRequest(sql, `reset|${attemptKey(ctx.headers, ctx.body.email)}`);
          if (refused) {
            throw new APIError("TOO_MANY_REQUESTS", { code: "RESET_WAIT", message: "Wait before asking again", ...resetLimit(refused) });
          }
        }
      }),
      // acertou: zera a contagem. Errou: avisa quanto falta para travar.
      after: createAuthMiddleware(async (ctx) => {
        // diz à tela quantos reenvios sobram e quando o próximo é aceito
        if (ctx.path === "/request-password-reset" && typeof ctx.body?.email === "string") {
          if (ctx.context.returned instanceof APIError) return;
          const { failures, lockedMs } = await attemptState(sql, `reset|${attemptKey(ctx.headers, ctx.body.email)}`);
          return ctx.json({ status: true, ...resetLimit({ failures, lockedMs }) });
        }
        if (ctx.path !== "/sign-in/email" || typeof ctx.body?.email !== "string") return;
        const key = attemptKey(ctx.headers, ctx.body.email);
        if (ctx.context.newSession) return clearAttempts(sql, key);
        const { returned } = ctx.context;
        if (!(returned instanceof APIError) || returned.body?.code !== "INVALID_EMAIL_OR_PASSWORD") return;
        const { failures, lockedMs } = await attemptState(sql, key);
        if (lockedMs) throw locked(lockedMs);
        const remaining = attemptsLeft(failures);
        if (remaining) throw new APIError("UNAUTHORIZED", { ...returned.body, remaining });
      }),
    },
    databaseHooks: {
      user: {
        create: {
          // Só cria conta quem tem um pagamento aprovado.
          // O e-mail do administrador nunca se cadastra: a conta dele vem da env.
          before: async (user, ctx) => {
            const order = text(ctx?.body?.order);
            if (isAdminEmail(user.email) || !order) {
              throw new APIError("FORBIDDEN", { code: "SIGNUP_CLOSED", message: "Signup is closed" });
            }
            const problem = claimProblem(await findOrder(order), user.email);
            if (problem) throw new APIError("FORBIDDEN", { code: "INVALID_FIELD", message: problem });
          },
          after: async (user, ctx) => {
            const order = text(ctx?.body?.order);
            if (order) await claimOrder(order, user.id);
          },
        },
      },
      session: {
        create: {
          before: async (session) => {
            const [found] = await db
              .select({ blockedAt: schema.user.blockedAt })
              .from(schema.user)
              .where(eq(schema.user.id, session.userId));
            if (found?.blockedAt) {
              throw new APIError("FORBIDDEN", { code: "ACCOUNT_BLOCKED", message: "Account is blocked" });
            }
          },
          after: touch,
        },
        update: { after: touch },
      },
    },
    // erros internos do login também vão para o painel
    logger: {
      log: (level, message, ...args) => {
        console[level](message, ...args);
        if (level !== "error") return;
        const cause = args.find((arg) => arg instanceof Error);
        waitUntil(recordError("server", { message: `Login: ${message} ${cause?.message ?? ""}`, stack: cause?.stack, path: "/api/auth" }));
      },
    },
    // em memória não funciona nos Workers; o limite de tentativas fica no banco
    // no login, a trava principal é a contagem acima; este teto segura quem troca de e-mail a cada tentativa
    rateLimit: { enabled: true, storage: "database", customRules: { "/sign-in/email": { window: 60, max: 30 } } },
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  return (auth ??= createAuth());
}
