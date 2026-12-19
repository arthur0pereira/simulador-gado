import { defineConfig } from "drizzle-kit";

process.loadEnvFile(".env");

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./db/migrations",
  // o Neon recomenda conexão direta (sem pooler) para migrações
  dbCredentials: { url: process.env.DATABASE_URL!.replace("-pooler", "") },
});
