// Envio de e-mails pela Resend. Todo e-mail sai com o mesmo modelo da marca (HTML + texto puro).
import { env } from "cloudflare:workers";
import { RESET_LINK_MINUTES } from "./auth-rules";
import { recordError } from "./errors";

// Cores da marca (brand/BRAND_GUIDELINES.md)
const BRAND = {
  green: "#236436", // Verde Pasto
  gold: "#C6861C", // Ouro Campo
  ink: "#16211B", // Grafite Campo
  muted: "#545A55", // Cinza Pasto
  paper: "#F6F7F4", // Papel Campo
};

const origin = () => env.BETTER_AUTH_URL.replace(/\/+$/, "");

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] as string);

type Letter = {
  subject: string;
  /** Trecho que aparece ao lado do assunto na caixa de entrada. */
  preheader: string;
  /** Título grande dentro do banner verde. Diz logo do que se trata o e-mail. */
  banner: string;
  /** Frase principal, logo abaixo do banner. */
  lead: string;
  button: string;
  link: string;
  /** Avisos finais (validade, segurança). */
  notes: string[];
};

function letterHtml(letter: Letter): string {
  const notes = letter.notes
    .map((note) => `<p style="margin:0 0 6px;font-size:14px;line-height:1.5;color:${BRAND.muted};">${escapeHtml(note)}</p>`)
    .join("");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(letter.subject)}</title>
</head>
<body style="margin:0;padding:0;background:${BRAND.paper};font-family:Outfit,'Segoe UI',Roboto,Arial,sans-serif;color:${BRAND.ink};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(letter.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.paper};">
<tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;">

<tr><td bgcolor="${BRAND.green}" align="center" style="background:${BRAND.green};padding:40px 28px 36px;">
  <img src="${origin()}/brand/email/logo-white.png" width="240" alt="Lote Certo" style="display:block;margin:0 auto;width:240px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;">
  <div style="width:56px;height:4px;background:${BRAND.gold};border-radius:2px;margin:28px auto 0;font-size:0;line-height:0;">&nbsp;</div>
  <h1 style="margin:24px 0 0;font-size:28px;line-height:1.25;font-weight:700;color:#ffffff;">${escapeHtml(letter.banner)}</h1>
</td></tr>

<tr><td style="padding:36px 40px 8px;">
  <p style="margin:0 0 18px;font-size:17px;line-height:1.6;color:${BRAND.ink};">${escapeHtml(letter.lead)}</p>
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;">
    <tr><td bgcolor="${BRAND.green}" style="background:${BRAND.green};border-radius:10px;">
      <a href="${escapeHtml(letter.link)}" style="display:inline-block;padding:15px 30px;font-size:16px;font-weight:600;line-height:1;color:#ffffff;text-decoration:none;border-radius:10px;">${escapeHtml(letter.button)}</a>
    </td></tr>
  </table>
  <p style="margin:0 0 28px;font-size:13px;line-height:1.5;color:${BRAND.muted};">Se o botão não funcionar, copie e cole este endereço no navegador:<br><a href="${escapeHtml(letter.link)}" style="color:${BRAND.green};word-break:break-all;">${escapeHtml(letter.link)}</a></p>
</td></tr>

<tr><td style="padding:0 40px 36px;">
  <div style="border-left:4px solid ${BRAND.gold};background:${BRAND.paper};border-radius:8px;padding:16px 20px;">
    ${notes}
  </div>
</td></tr>

<tr><td style="padding:20px 40px;border-top:1px solid #e6e8e3;">
  <p style="margin:0;font-size:12px;line-height:1.5;color:${BRAND.muted};text-align:center;">Lote Certo · Este e-mail foi enviado automaticamente, não responda a esta mensagem.</p>
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}

/** Texto puro para quem não lê HTML (e para filtros de spam). */
function letterText(letter: Letter): string {
  return [letter.banner, "", letter.lead, "", `${letter.button}: ${letter.link}`, "", ...letter.notes, "", "Lote Certo"].join("\n");
}

/** Falhar aqui não desfaz o que veio antes: o erro vai para o painel. */
async function send(to: string, letter: Letter, failure: string, path: string) {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) return;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to,
        subject: letter.subject,
        html: letterHtml(letter),
        text: letterText(letter),
      }),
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
    {
      subject: "Seu acesso ao Lote Certo",
      preheader: "Pagamento aprovado. Crie sua senha para entrar no simulador.",
      banner: "Seu acesso está liberado",
      lead: "Pagamento aprovado. Obrigado pela compra!",
      button: "Criar minha senha",
      link,
      notes: ["Use este mesmo e-mail no cadastro.", "O link vale para uma conta só; não repasse."],
    },
    "E-mail de acesso não enviado",
    "/api/checkout",
  );

export const sendResetEmail = (to: string, link: string) =>
  send(
    to,
    {
      subject: "Redefinir sua senha do Lote Certo",
      preheader: "Recebemos um pedido para trocar a sua senha.",
      banner: "Redefinir sua senha",
      lead: "Recebemos um pedido para trocar a sua senha. Clique no botão abaixo para criar uma nova.",
      button: "Criar nova senha",
      link,
      notes: [
        `O link vale por ${RESET_LINK_MINUTES} minutos e só funciona uma vez; não repasse.`,
        "Se não foi você, ignore este e-mail: a sua senha continua a mesma.",
      ],
    },
    "E-mail de redefinição de senha não enviado",
    "/api/auth/request-password-reset",
  );
