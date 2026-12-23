// O próprio afiliado só altera a chave Pix.
import { parsePixKey } from "@/lib/affiliate-rules";
import { setPixKey } from "@/lib/affiliates";
import { userIdOf } from "@/lib/session";

export async function PUT(request: Request) {
  const userId = await userIdOf(request);
  if (!userId) return new Response(null, { status: 401 });
  const { pixKey } = ((await request.json().catch(() => null)) ?? {}) as { pixKey?: unknown };
  if (typeof pixKey !== "string") return new Response(null, { status: 400 });
  return new Response(null, { status: (await setPixKey(userId, parsePixKey(pixKey))) ? 204 : 404 });
}
