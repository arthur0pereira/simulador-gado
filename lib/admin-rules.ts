// Regras do painel que não dependem do servidor, para poderem ser testadas.

// sem 0/O, 1/l/I: a senha provisória é copiada ou ditada para o cliente
const ALPHABET = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function temporaryPassword(length = 12) {
  // descarta os bytes que favoreceriam o começo do alfabeto
  const limit = 256 - (256 % ALPHABET.length);
  let password = "";
  while (password.length < length) {
    for (const byte of crypto.getRandomValues(new Uint8Array(length))) {
      if (byte < limit && password.length < length) password += ALPHABET[byte % ALPHABET.length];
    }
  }
  return password;
}

/** No lugar do hash, na conta do administrador: a senha dele vem de ADMIN_PASSWORD, não do banco. */
export const PASSWORD_FROM_ENV = "env";

/** Compara pelos resumos, para o tempo da resposta não revelar quanto da senha está certo. */
export async function matchesAdminPassword(password: string, expected: string | undefined) {
  // sem senha (ou curta demais) na env, ninguém entra como administrador
  if (!expected || expected.length < 8) return false;
  const digest = async (value: string) =>
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  const [a, b] = await Promise.all([digest(password), digest(expected)]);
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0;
}

export function parseNewClient(body: unknown) {
  const { name, email } = (body ?? {}) as { name?: unknown; email?: unknown };
  if (typeof name !== "string" || typeof email !== "string") return null;
  const client = { name: name.trim().slice(0, 80), email: email.trim().toLowerCase() };
  if (!client.name || client.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client.email)) return null;
  return client;
}

// Erros de consulta trazem os valores enviados ao banco (e-mail, token de sessão...) numa linha "params:".
const PARAMS = /\nparams:[\s\S]*?(?=\n\s+at |$)/g;
// o Postgres recusa o byte nulo, e o erro se perderia
const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.replaceAll("\0", "").replace(PARAMS, "").slice(0, max) : "";

/** Limita os tamanhos e tira a parte do endereço depois de "?" ou "#", que pode ter dados pessoais. */
export function cleanError(raw: { message?: unknown; stack?: unknown; path?: unknown; userAgent?: unknown }) {
  const message = text(raw.message, 500).trim();
  if (!message) return null;
  return {
    message,
    stack: text(raw.stack, 4000),
    path: text(raw.path, 2000).split(/[?#]/)[0].slice(0, 300),
    userAgent: text(raw.userAgent, 300),
  };
}
