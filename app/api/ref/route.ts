// Registra o clique num link de afiliado (?ref=). É público: quem chega ainda não tem conta.
import { isAffiliateCode, isBot, REF_COOKIE_DAYS } from "@/lib/affiliate-rules";
import { recordClick } from "@/lib/affiliates";

const UUID = /^[0-9a-f-]{36}$/;

export async function POST(request: Request) {
  const url = new URL(request.url);
  // só o próprio site envia
  if (request.headers.get("origin") !== url.origin) return new Response(null, { status: 403 });
  const none = new Response(null, { status: 204 });
  if (isBot(request.headers.get("user-agent") ?? "")) return none;
  const { code } = ((await request.json().catch(() => null)) ?? {}) as { code?: unknown };
  if (!isAffiliateCode(code)) return none;

  const found = request.headers.get("cookie")?.match(/(?:^|;\s*)vid=([^;]+)/)?.[1];
  const visitor = found && UUID.test(found) ? found : crypto.randomUUID();
  // código inexistente ou pausado não apaga a indicação anterior
  if (!(await recordClick(code, visitor))) return none;

  const headers = new Headers();
  const secure = url.protocol === "https:" ? "; Secure" : "";
  const options = `; Path=/; Max-Age=${REF_COOKIE_DAYS * 86_400}; HttpOnly; SameSite=Lax${secure}`;
  headers.append("set-cookie", `ref=${code}${options}`); // vale o último clique
  headers.append("set-cookie", `vid=${visitor}${options}`);
  return new Response(null, { status: 204, headers });
}
