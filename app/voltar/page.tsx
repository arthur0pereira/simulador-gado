"use client";

import { useEffect } from "react";

/** Destino de quem tenta abrir uma tela sem permissão: volta para a última tela usada. */
export default function Voltar() {
  useEffect(() => {
    const last = sessionStorage.getItem("last-page");
    window.location.replace(last && !last.startsWith("/admin") ? last : "/simulador");
  }, []);
  return null;
}
