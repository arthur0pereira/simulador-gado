import { isAdminRequest } from "@/lib/admin";
import { parseNewClient } from "@/lib/admin-rules";
import { createClient } from "@/lib/clients";

export async function POST(request: Request) {
  if (!(await isAdminRequest(request))) return Response.json({ error: "not_found" }, { status: 404 });
  const data = parseNewClient(await request.json().catch(() => null));
  if (!data) return Response.json({ error: "invalid" }, { status: 400 });
  const created = await createClient(data.name, data.email);
  if (!created) return Response.json({ error: "exists" }, { status: 409 });
  return Response.json(created, { status: 201, headers: { "cache-control": "no-store" } });
}
