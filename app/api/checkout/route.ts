// Começa a compra. É público: quem chega ainda não tem conta.
import { isAffiliateCode } from "@/lib/affiliate-rules";
import { startCheckout } from "@/lib/checkout";
import { parseCheckout } from "@/lib/checkout-rules";
import { recordError } from "@/lib/errors";

export async function POST(request: Request) {
  // só o próprio site envia
  if (request.headers.get("origin") !== new URL(request.url).origin) return new Response(null, { status: 403 });
  const email = parseCheckout(await request.json().catch(() => null));
  if (!email) return Response.json({ error: "invalid" }, { status: 400 });

  const ref = request.headers.get("cookie")?.match(/(?:^|;\s*)ref=([^;]+)/)?.[1];
  try {
    const result = await startCheckout(email, isAffiliateCode(ref) ? ref : undefined);
    if (result.error) return Response.json(result, { status: result.error === "too_many" ? 429 : 409 });
    return Response.json(result, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    await recordError("server", { message: `Checkout: ${(error as Error).message}`, stack: (error as Error).stack, path: "/api/checkout" });
    return Response.json({ error: "unavailable" }, { status: 502 });
  }
}
