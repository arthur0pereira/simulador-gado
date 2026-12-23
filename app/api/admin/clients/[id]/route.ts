import { isAdminRequest } from "@/lib/admin";
import { findClient, resetPassword, setBlocked } from "@/lib/clients";

const notFound = () => Response.json({ error: "not_found" }, { status: 404 });

/** Dados do cliente para o modal do painel. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest(request))) return notFound();
  const { id } = await params;
  const client = await findClient(id);
  if (!client) return notFound();
  return Response.json({ client }, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest(request))) return notFound();
  const { id } = await params;
  if (!(await findClient(id))) return notFound();
  const { action } = ((await request.json().catch(() => null)) ?? {}) as { action?: unknown };

  if (action === "block" || action === "unblock") {
    await setBlocked(id, action === "block");
    return new Response(null, { status: 204 });
  }
  if (action === "reset") {
    const password = await resetPassword(id);
    return password ? Response.json({ password }, { headers: { "cache-control": "no-store" } }) : notFound();
  }
  return Response.json({ error: "invalid" }, { status: 400 });
}
