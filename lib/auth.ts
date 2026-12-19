import { env } from "cloudflare:workers";
import { neon } from "@neondatabase/serverless";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "@/db/schema";
import { passwordInDatabase } from "./password";

function createAuth() {
  const sql = neon(env.DATABASE_URL);

  return betterAuth({
    appName: "Simulador de Recria e Engorda",
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    database: drizzleAdapter(drizzle({ client: sql, schema }), { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 72,
      password: passwordInDatabase(sql),
    },
    databaseHooks: {
      user: {
        create: {
          // Até existir pagamento (Fase 2), a versão publicada só aceita o cadastro do administrador.
          before: async (user) => {
            const isAdmin = user.email.toLowerCase() === env.ADMIN_EMAIL.trim().toLowerCase();
            if (!import.meta.env.DEV && !isAdmin) {
              throw new APIError("FORBIDDEN", { code: "SIGNUP_CLOSED", message: "Signup is closed" });
            }
          },
        },
      },
    },
    // em memória não funciona nos Workers; o limite de tentativas fica no banco
    rateLimit: { enabled: true, storage: "database" },
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  return (auth ??= createAuth());
}
