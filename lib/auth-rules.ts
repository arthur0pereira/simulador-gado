// Regras de cadastro e de tentativas de login, usadas pela tela e pelo servidor.

/** Devolve o problema do nome, ou null se ele serve. */
export function nameProblem(value: string) {
  const name = value.trim();
  if (name.length > 80) return "O nome pode ter no máximo 80 caracteres.";
  if (!/^[\p{L}\p{M} .'’-]*$/u.test(name)) return "Use apenas letras no nome.";
  if ((name.match(/\p{L}/gu)?.length ?? 0) < 2) return "Digite o seu nome.";
  return null;
}

export function emailProblem(value: string) {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.\p{L}{2,}$/u.test(value.trim()) ? null : "Digite um e-mail completo, como nome@exemplo.com.";
}

export const PASSWORD_HINT = "Pelo menos 8 caracteres, com 2 números e 1 caractere especial (como ! @ # $).";

/** Regras para senha nova. Os espaços do começo e do fim não contam. */
export function passwordProblem(value: string) {
  const password = value.trim();
  if (!password) return "Digite uma senha.";
  if (password.length < 8) return "A senha precisa ter pelo menos 8 caracteres.";
  // o bcrypt ignora o que passa de 72 bytes; letras com acento ocupam 2
  if (new TextEncoder().encode(password).length > 72) return "A senha é longa demais.";
  if ((password.match(/\d/g)?.length ?? 0) < 2) return "A senha precisa ter pelo menos 2 números.";
  if (!/[^\p{L}\p{M}\p{N}\s]/u.test(password)) return "A senha precisa ter pelo menos 1 caractere especial.";
  return null;
}

/** Validade do link de redefinição de senha. */
export const RESET_LINK_MINUTES = 30;
/** Quantos links ainda válidos uma conta pode ter: segura quem tenta encher a caixa de entrada de outra pessoa. */
export const MAX_RESET_LINKS = 3;
/** Intervalo mínimo entre dois pedidos para o mesmo e-mail. */
export const RESET_WAIT_MS = 60_000;
/** Depois do último pedido permitido, ou sem pedir nada por este tempo, a contagem recomeça. */
export const RESET_FORGET_MS = RESET_LINK_MINUTES * 60_000;

// A cada 10 erros seguidos o login trava: 15 s na primeira vez, 1 min nas seguintes.
export const ATTEMPTS_PER_LOCK = 10;
export const WARN_REMAINING = 3;
export const FIRST_LOCK_MS = 15_000;
export const NEXT_LOCK_MS = 60_000;
/** Sem erros por este tempo, a contagem recomeça. */
export const FORGET_AFTER_MS = 15 * 60_000;

/** Quantas tentativas faltam para travar, quando já é hora de avisar; senão, null. */
export function attemptsLeft(failures: number) {
  const left = ATTEMPTS_PER_LOCK - (failures % ATTEMPTS_PER_LOCK);
  return left <= WARN_REMAINING ? left : null;
}
