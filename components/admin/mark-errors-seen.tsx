"use client";

import { useEffect } from "react";

/**
 * Marca os erros como vistos só quando a tela abre de fato no navegador:
 * marcar no servidor contaria também o carregamento antecipado dos links.
 */
export function MarkErrorsSeen({ until }: { until: string }) {
  useEffect(() => {
    fetch("/api/admin/errors", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ until }),
    }).catch(() => {});
  }, [until]);
  return null;
}
