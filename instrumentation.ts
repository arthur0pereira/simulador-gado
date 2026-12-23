import { waitUntil } from "cloudflare:workers";
import { recordError } from "@/lib/errors";

/** Chamado pelo servidor quando uma página ou rota lança um erro. */
export function onRequestError(error: unknown, request: { path: string; headers: Record<string, string | string[] | undefined> }) {
  const { message, stack, cause } = error instanceof Error ? error : new Error(String(error));
  const userAgent = request.headers["user-agent"];
  // a causa vem primeiro: é ela que explica, e a mensagem é cortada no fim
  const full = cause instanceof Error ? `${cause.message} | ${message}` : message;
  // waitUntil: sem ele o Worker pode encerrar antes de gravar
  waitUntil(recordError("server", { message: full, stack, path: request.path, userAgent }));
}
