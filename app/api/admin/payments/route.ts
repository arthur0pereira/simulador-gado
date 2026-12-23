import { isAdminRequest } from "@/lib/admin";
import { parseSettings } from "@/lib/payment-rules";
import { saveSettings } from "@/lib/payments";

/** Grava o preço e a InfiniteTag. */
export async function PUT(request: Request) {
  if (!(await isAdminRequest(request))) return Response.json({ error: "not_found" }, { status: 404 });
  const values = parseSettings(await request.json().catch(() => null));
  if (!values) return Response.json({ error: "invalid" }, { status: 400 });
  await saveSettings(values);
  return new Response(null, { status: 204 });
}
