"use client";

import { useEffect } from "react";

const sent = new Set<string>();

export function reportError(error: unknown) {
  const { message, stack } = error instanceof Error ? error : new Error(String(error));
  // o mesmo erro em repetição é enviado uma vez por página
  if (sent.has(message) || sent.size >= 10) return;
  sent.add(message);
  fetch("/api/errors", {
    method: "POST",
    body: JSON.stringify({ message: message.slice(0, 500), stack: stack?.slice(0, 4000), path: window.location.pathname }),
    keepalive: true,
  }).catch(() => {});
}

export function ErrorReporter() {
  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      // "Script error." sem detalhes vem de extensões e scripts de fora
      if (event.message !== "Script error.") reportError(event.error ?? event.message);
    };
    const onRejection = (event: PromiseRejectionEvent) => reportError(event.reason);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
