// Aviso de pagamento da InfinitePay. Não tem assinatura: o conteúdo é sempre conferido no payment_check.
// Responder fora de 2xx faz a InfinitePay tentar de novo.
import { env } from "cloudflare:workers";
import { confirmPayment } from "@/lib/checkout";
import { parseReceipt } from "@/lib/checkout-rules";
import { recordError } from "@/lib/errors";

export async function POST(request: Request) {
  const secret = env.WEBHOOK_SECRET;
  if (secret && new URL(request.url).searchParams.get("key") !== secret) return new Response(null, { status: 404 });

  const receipt = parseReceipt(await request.json().catch(() => null));
  if (!receipt) return Response.json({ error: "invalid" }, { status: 400 });
  try {
    if (await confirmPayment(receipt)) return Response.json({ success: true });
    return Response.json({ error: "not_confirmed" }, { status: 400 });
  } catch (error) {
    await recordError("server", { message: `Webhook: ${(error as Error).message}`, stack: (error as Error).stack, path: "/api/checkout/webhook" });
    return Response.json({ error: "unavailable" }, { status: 500 });
  }
}
