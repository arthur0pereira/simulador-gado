import { isAdminRequest } from "@/lib/admin";
import { parseAffiliate } from "@/lib/affiliate-rules";
import { deleteAffiliate, findAffiliate, registerPayout, setPaused, updateAffiliate } from "@/lib/affiliates";

type Context = { params: Promise<{ id: string }> };

const notFound = () => Response.json({ error: "not_found" }, { status: 404 });

/** O afiliado, só se quem pede é o administrador. */
async function target(request: Request, { params }: Context) {
  return (await isAdminRequest(request)) ? findAffiliate((await params).id) : undefined;
}

export async function PUT(request: Request, context: Context) {
  const affiliate = await target(request, context);
  if (!affiliate) return notFound();
  const data = parseAffiliate(await request.json().catch(() => null));
  if (!data) return Response.json({ error: "invalid" }, { status: 400 });
  await updateAffiliate(affiliate.id, affiliate.userId, data);
  return new Response(null, { status: 204 });
}

export async function POST(request: Request, context: Context) {
  const affiliate = await target(request, context);
  if (!affiliate) return notFound();
  const { action } = ((await request.json().catch(() => null)) ?? {}) as { action?: unknown };

  if (action === "pause" || action === "resume") {
    await setPaused(affiliate.id, action === "pause");
    return new Response(null, { status: 204 });
  }
  if (action === "payout") {
    const amountCents = await registerPayout(affiliate.id);
    return amountCents ? Response.json({ amountCents }) : Response.json({ error: "nothing_due" }, { status: 409 });
  }
  return Response.json({ error: "invalid" }, { status: 400 });
}

export async function DELETE(request: Request, context: Context) {
  const affiliate = await target(request, context);
  if (!affiliate) return notFound();
  if (!(await deleteAffiliate(affiliate))) return Response.json({ error: "has_history" }, { status: 409 });
  return new Response(null, { status: 204 });
}
