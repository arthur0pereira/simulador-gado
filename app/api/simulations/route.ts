import { userIdOf } from "@/lib/session";
import { createSimulation, readSimulation } from "@/lib/simulations";

export async function POST(request: Request) {
  const userId = await userIdOf(request);
  if (!userId) return Response.json({ error: "unauthorized" }, { status: 401 });
  const data = await readSimulation(request);
  if (!data) return Response.json({ error: "invalid" }, { status: 400 });
  const id = await createSimulation(userId, data.name, data.inputs);
  if (!id) return Response.json({ error: "limit" }, { status: 409 });
  return Response.json({ id }, { status: 201 });
}
