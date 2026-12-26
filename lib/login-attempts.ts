// Contagem de erros de login e de pedidos de redefinição de senha no banco, por aparelho (IP) e e-mail.
import type { NeonQueryFunction } from "@neondatabase/serverless";
import {
  ATTEMPTS_PER_LOCK,
  FIRST_LOCK_MS,
  FORGET_AFTER_MS,
  MAX_RESET_LINKS,
  NEXT_LOCK_MS,
  RESET_FORGET_MS,
  RESET_WAIT_MS,
} from "./auth-rules";

type Sql = NeonQueryFunction<false, false>;

/**
 * Conta a tentativa antes de conferir a senha, para pedidos simultâneos não escaparem da conta.
 * Devolve quanto falta, em ms, quando já está travado; senão, 0.
 */
export async function countAttempt(sql: Sql, key: string) {
  const now = Date.now();
  const forgotten = now - FORGET_AFTER_MS;
  const rows = await sql`
    insert into login_attempt as a (key, failures, last_failure, locked_until)
    values (${key}, 1, ${now}, 0)
    on conflict (key) do update set
      failures = case when a.last_failure < ${forgotten} then 1 else a.failures + 1 end,
      last_failure = ${now},
      locked_until = case
        when a.last_failure >= ${forgotten} and (a.failures + 1) % ${ATTEMPTS_PER_LOCK}::int = 0
        then ${now}::bigint + case when a.failures + 1 = ${ATTEMPTS_PER_LOCK}::int then ${FIRST_LOCK_MS}::int else ${NEXT_LOCK_MS}::int end
        else 0
      end
    where a.locked_until <= ${now}
    returning key`;
  if (rows.length) return 0;
  return (await attemptState(sql, key)).lockedMs;
}

/**
 * Conta um pedido de redefinição de senha: um a cada RESET_WAIT_MS e no máximo MAX_RESET_LINKS seguidos.
 * Devolve a situação quando o pedido não pode ser feito agora; senão, null.
 */
export async function countResetRequest(sql: Sql, key: string) {
  const now = Date.now();
  const forgotten = now - RESET_FORGET_MS;
  const rows = await sql`
    insert into login_attempt as a (key, failures, last_failure, locked_until)
    values (${key}, 1, ${now}, ${now + RESET_WAIT_MS})
    on conflict (key) do update set
      failures = case when a.last_failure <= ${forgotten} then 1 else a.failures + 1 end,
      last_failure = ${now},
      locked_until = ${now}::bigint + case
        when a.last_failure > ${forgotten} and a.failures + 1 >= ${MAX_RESET_LINKS}::int then ${RESET_FORGET_MS}::int
        else ${RESET_WAIT_MS}::int
      end
    where a.locked_until <= ${now}
    returning key`;
  return rows.length ? null : attemptState(sql, key);
}

export async function attemptState(sql: Sql, key: string) {
  const [row] = await sql`select failures, locked_until from login_attempt where key = ${key}`;
  return { failures: Number(row?.failures ?? 0), lockedMs: Math.max(0, Number(row?.locked_until ?? 0) - Date.now()) };
}

export async function clearAttempts(sql: Sql, key: string) {
  await sql`delete from login_attempt where key = ${key}`;
}
