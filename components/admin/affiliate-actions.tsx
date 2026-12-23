"use client";

import { Button } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { brl } from "@/lib/format";

type Action = "pause" | "resume" | "payout" | "delete";

/** Pausar, reativar, registrar repasse e apagar, sempre com confirmação. */
export function AffiliateActions({
  id,
  paused,
  due,
  deletable,
}: {
  id: string;
  paused: boolean;
  due: number;
  deletable: boolean;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState<Action | null>(null);
  const [message, setMessage] = useState({ ok: true, text: "" });
  const [pending, setPending] = useState(false);

  const amount = brl(due / 100);
  const labels: Record<Action, string> = {
    payout: "Registrar repasse",
    pause: "Pausar link",
    resume: "Reativar link",
    delete: "Apagar afiliado",
  };
  const confirm: Record<Action, string> = {
    payout: `Faça o Pix de ${amount} antes. Registrar marca essas comissões como pagas e não dá para desfazer.`,
    pause: "O link para de contar cliques e vendas novas. O afiliado continua entrando para ver o histórico.",
    resume: "O link volta a contar cliques e vendas.",
    delete: "O cadastro de afiliado é apagado de vez.",
  };

  async function run(action: Action) {
    setMessage({ ok: true, text: "" });
    setPending(true);
    const response = await fetch(`/api/admin/affiliates/${id}`, {
      method: action === "delete" ? "DELETE" : "POST",
      headers: { "content-type": "application/json" },
      body: action === "delete" ? undefined : JSON.stringify({ action }),
    }).catch(() => null);
    setPending(false);
    setConfirming(null);
    if (!response?.ok) return setMessage({ ok: false, text: "Não foi possível concluir. Atualize a página e tente de novo." });
    if (action === "delete") return router.push("/admin/afiliados");
    if (action === "payout") {
      const { amountCents } = (await response.json()) as { amountCents: number };
      setMessage({ ok: true, text: `Repasse de ${brl(amountCents / 100)} registrado.` });
    }
    router.refresh();
  }

  const actions: Action[] = [
    ...(due > 0 ? (["payout"] as const) : []),
    paused ? "resume" : "pause",
    ...(deletable ? (["delete"] as const) : []),
  ];

  return (
    <div className="flex flex-col gap-3">
      {confirming ? (
        <div className="enter border-border bg-surface flex flex-col gap-3 rounded-2xl border p-4">
          <p>{confirm[confirming]}</p>
          <div className="flex gap-3">
            <Button variant="outline" fullWidth className="h-12 text-base" onPress={() => setConfirming(null)}>
              Cancelar
            </Button>
            <Button
              variant={confirming === "delete" || confirming === "pause" ? "danger" : "primary"}
              fullWidth
              className="h-12 text-base font-bold"
              isPending={pending}
              onPress={() => run(confirming)}
            >
              {pending ? "Aguarde..." : labels[confirming]}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row">
          {actions.map((action) => (
            <Button
              key={action}
              variant={action === "payout" ? "primary" : "outline"}
              fullWidth
              className="h-12 text-base"
              onPress={() => setConfirming(action)}
            >
              {action === "payout" ? `${labels.payout} (${amount})` : labels[action]}
            </Button>
          ))}
        </div>
      )}
      {message.text && (
        <p role="status" className={message.ok ? "font-semibold text-green-800" : "text-red-700"}>
          {message.text}
        </p>
      )}
    </div>
  );
}
