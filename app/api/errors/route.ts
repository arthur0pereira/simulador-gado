// Recebe os erros do navegador. É público (o erro pode acontecer na tela de login).
import { recordError } from "@/lib/errors";
import { userIdOf } from "@/lib/session";

export async function POST(request: Request) {
  // só o próprio site envia
  if (request.headers.get("origin") !== new URL(request.url).origin) return new Response(null, { status: 403 });
  const body = await request.text();
  if (body.length > 10_000) return new Response(null, { status: 413 });
  try {
    const { message, stack, path } = JSON.parse(body);
    const userAgent = request.headers.get("user-agent");
    await recordError("browser", { message, stack, path, userAgent }, await userIdOf(request).catch(() => undefined));
  } catch {
    return new Response(null, { status: 400 });
  }
  return new Response(null, { status: 204 });
}
