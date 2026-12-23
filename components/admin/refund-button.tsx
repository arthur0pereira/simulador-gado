"use client";

import { Button } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function RefundButton({ id }: { id: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    setError("");
    setPending(true);
    const response = await fetch("/api/admin/payments", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => null);
    setPending(false);
    setConfirming(false);
    if (!response?.ok) return setError("Não foi possível concluir. Tente de novo.");
    router.refresh();
  }

  if (!confirming) {
    return (
      <>
        <Button variant="outline" className="h-12 self-start text-base" onPress={() => setConfirming(true)}>
          Marcar como reembolsado
        </Button>
        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}
      </>
    );
  }

  return (
    <div className="enter border-border flex flex-col gap-3 rounded-2xl border p-4">
      <p>
        Devolva o dinheiro no app da InfinitePay antes. Aqui a venda deixa de contar e o comprador perde o acesso. Não dá
        para desfazer a marcação.
      </p>
      <div className="flex gap-3">
        <Button variant="outline" fullWidth className="h-12 text-base" onPress={() => setConfirming(false)}>
          Cancelar
        </Button>
        <Button variant="danger" fullWidth className="h-12 text-base font-bold" isPending={pending} onPress={run}>
          {pending ? "Aguarde..." : "Reembolsar"}
        </Button>
      </div>
    </div>
  );
}
