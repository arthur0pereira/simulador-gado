import { userIdOf } from "@/lib/session";
import { deleteSimulation, readSimulation, updateSimulation } from "@/lib/simulations";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Context) {
  const userId = await userIdOf(request);
  if (!userId) return Response.json({ error: "unauthorized" }, { status: 401 });
  const data = await readSimulation(request);
  if (!data) return Response.json({ error: "invalid" }, { status: 400 });
  const { id } = await params;
  const found = await updateSimulation(userId, id, data.name, data.inputs);
  return found ? Response.json({ id }) : Response.json({ error: "not_found" }, { status: 404 });
}

export async function DELETE(request: Request, { params }: Context) {
  const userId = await userIdOf(request);
  if (!userId) return Response.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const found = await deleteSimulation(userId, id);
  return found ? new Response(null, { status: 204 }) : Response.json({ error: "not_found" }, { status: 404 });
}
