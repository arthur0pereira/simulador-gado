import type { NeonQueryFunction } from "@neondatabase/serverless";
import { APIError } from "better-auth/api";

// O hash (bcrypt) roda no Postgres: o plano grátis da Cloudflare tem só 10 ms de CPU.
// O bcrypt ignora o que passa de 72 bytes, então senhas maiores são recusadas.
export function passwordInDatabase(sql: NeonQueryFunction<false, false>) {
  return {
    async hash(password: string) {
      if (new TextEncoder().encode(password).length > 72) {
        throw new APIError("BAD_REQUEST", { code: "PASSWORD_TOO_LONG", message: "Password too long" });
      }
      const [row] = await sql`select crypt(${password}, gen_salt('bf', 10)) as hash`;
      return row.hash as string;
    },
    async verify({ hash, password }: { hash: string; password: string }) {
      const [row] = await sql`select crypt(${password}, ${hash}) = ${hash} as ok`;
      return row.ok === true;
    },
  };
}
