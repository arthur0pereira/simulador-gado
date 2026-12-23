import { isAdminRequest } from "@/lib/admin";
import { parseNewAffiliate } from "@/lib/affiliate-rules";
import { createAffiliate } from "@/lib/affiliates";

export async function POST(request: Request) {
  if (!(await isAdminRequest(request))) return Response.json({ error: "not_found" }, { status: 404 });
  const data = parseNewAffiliate(await request.json().catch(() => null));
  if (!data) return Response.json({ error: "invalid" }, { status: 400 });
  const created = await createAffiliate(data);
  if ("error" in created) return Response.json(created, { status: 409 });
  return Response.json(created, { status: 201, headers: { "cache-control": "no-store" } });
}
