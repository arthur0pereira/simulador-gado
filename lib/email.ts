// Envio de e-mails pela Resend.
import { env } from "cloudflare:workers";
import { RESET_LINK_MINUTES } from "./auth-rules";
import { recordError } from "./errors";

/** Falhar aqui não desfaz o que veio antes: o erro vai para o painel. */
async function send(to: string, subject: string, text: string, failure: string, path: string) {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) return;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ from: env.EMAIL_FROM, to, subject, text }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Resend respondeu ${response.status}: ${(await response.text()).slice(0, 200)}`);
  } catch (error) {
    await recordError("server", { message: `${failure}: ${(error as Error).message}`, path });
  }
}

/** O link para criar a senha depois da compra. */
export const sendAccessEmail = (to: string, link: string) =>
  send(
    to,
    "Seu acesso ao Lote Certo",
    `Pagamento aprovado. Obrigado!\n\nCrie sua senha para entrar no simulador:\n${link}\n\nUse este mesmo e-mail no cadastro. O link vale para uma conta só; não repasse.`,
    "E-mail de acesso não enviado",
    "/api/checkout",
  );

export const sendResetEmail = (to: string, link: string) =>
  send(
    to,
    "Redefinir sua senha do Lote Certo",
    `Recebemos um pedido para trocar a sua senha.\n\nCrie uma nova senha por este link:\n${link}\n\nO link vale por ${RESET_LINK_MINUTES} minutos e só funciona uma vez; não repasse.\nSe não foi você, ignore este e-mail: a sua senha continua a mesma.`,
    "E-mail de redefinição de senha não enviado",
    "/api/auth/request-password-reset",
  );
