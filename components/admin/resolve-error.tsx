"use client";

import { Button } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ResolveError({ source, message, path }: { source: string; message: string; path: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "pending" | "failed">("idle");

  async function resolve() {
    setState("pending");
    const response = await fetch("/api/admin/errors", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ source, message, path }),
    }).catch(() => null);
    if (!response?.ok) return setState("failed");
    router.refresh();
  }

  return (
    <Button variant="outline" className="h-12 self-start px-5 text-base" isPending={state === "pending"} onPress={resolve}>
      {state === "failed" ? "Falhou, tentar de novo" : "Marcar como resolvido"}
    </Button>
  );
}
