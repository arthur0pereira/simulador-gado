"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Busca os dados de novo a cada poucos segundos, só enquanto a aba está à vista. */
export function AutoRefresh({ seconds = 5 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const timer = setInterval(refresh, seconds * 1000);
    // ao voltar para a aba, atualiza na hora
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router, seconds]);
  return null;
}
