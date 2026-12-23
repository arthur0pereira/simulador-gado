// Envio de e-mails pela Resend.
import { env } from "cloudflare:workers";
import { recordError } from "./errors";

/** O link para criar a senha. Falhar aqui não desfaz o pagamento: o erro vai para o painel. */
export async function sendAccessEmail(to: string, link: string) {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) return;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to,
        subject: "Seu acesso ao Lote Certo",
        text: `Pagamento aprovado. Obrigado!\n\nCrie sua senha para entrar no simulador:\n${link}\n\nUse este mesmo e-mail no cadastro. O link vale para uma conta só; não repasse.`,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Resend respondeu ${response.status}: ${(await response.text()).slice(0, 200)}`);
  } catch (error) {
    await recordError("server", { message: `E-mail de acesso não enviado: ${(error as Error).message}`, path: "/api/checkout" });
  }
}
