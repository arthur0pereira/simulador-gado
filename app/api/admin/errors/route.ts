import { isAdminRequest } from "@/lib/admin";
import { markErrorsSeen, resolveError } from "@/lib/errors";

export async function PATCH(request: Request) {
  if (!(await isAdminRequest(request))) return Response.json({ error: "not_found" }, { status: 404 });
  const { until } = ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const date = new Date(typeof until === "string" ? until : NaN);
  if (Number.isNaN(date.getTime())) return Response.json({ error: "invalid" }, { status: 400 });
  await markErrorsSeen(date);
  return new Response(null, { status: 204 });
}

export async function DELETE(request: Request) {
  if (!(await isAdminRequest(request))) return Response.json({ error: "not_found" }, { status: 404 });
  const { source, message, path } = ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  if ((source !== "server" && source !== "browser") || typeof message !== "string" || typeof path !== "string") {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  await resolveError(source, message, path);
  return new Response(null, { status: 204 });
}
