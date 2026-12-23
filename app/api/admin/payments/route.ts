import { isAdminRequest } from "@/lib/admin";
import { isOrderId } from "@/lib/checkout-rules";
import { parseSettings } from "@/lib/payment-rules";
import { refundPayment, saveSettings } from "@/lib/payments";

/** Grava o preço e a InfiniteTag. */
export async function PUT(request: Request) {
  if (!(await isAdminRequest(request))) return Response.json({ error: "not_found" }, { status: 404 });
  const values = parseSettings(await request.json().catch(() => null));
  if (!values) return Response.json({ error: "invalid" }, { status: 400 });
  await saveSettings(values);
  return new Response(null, { status: 204 });
}

/** Marca uma venda como reembolsada e bloqueia o comprador. */
export async function POST(request: Request) {
  if (!(await isAdminRequest(request))) return Response.json({ error: "not_found" }, { status: 404 });
  const { id } = ((await request.json().catch(() => null)) ?? {}) as { id?: unknown };
  if (!isOrderId(id)) return Response.json({ error: "invalid" }, { status: 400 });
  if (!(await refundPayment(id))) return Response.json({ error: "not_found" }, { status: 404 });
  return new Response(null, { status: 204 });
}
