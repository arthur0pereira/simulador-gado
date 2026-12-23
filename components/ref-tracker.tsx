"use client";

import { useEffect } from "react";

/** Avisa o servidor quando a página é aberta por um link de afiliado. Roda no navegador, o que já exclui a maioria dos robôs. */
export function RefTracker() {
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("ref");
    if (!code) return;
    fetch("/api/ref", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: code.trim().toLowerCase() }),
      keepalive: true,
    }).catch(() => {});
  }, []);
  return null;
}
