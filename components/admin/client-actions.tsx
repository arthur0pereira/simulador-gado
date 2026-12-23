"use client";

import { Button } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TemporaryPassword } from "./temporary-password";

type Action = "block" | "unblock" | "reset";

const CONFIRM: Record<Action, string> = {
  block: "A pessoa sai na hora e não consegue mais entrar.",
  unblock: "A pessoa volta a poder entrar.",
  reset: "A senha atual deixa de funcionar e a pessoa precisa entrar de novo.",
};

const LABEL: Record<Action, string> = { block: "Bloquear acesso", unblock: "Liberar acesso", reset: "Redefinir senha" };

export function ClientActions({ id, blocked, onDone }: { id: string; blocked: boolean; onDone?: () => void }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState<Action | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function run(action: Action) {
    setError("");
    setPassword("");
    setPending(true);
    const response = await fetch(`/api/admin/clients/${id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action }),
    }).catch(() => null);
    setPending(false);
    setConfirming(null);
    if (!response?.ok) return setError("Não foi possível concluir. Tente de novo.");
    if (action === "reset") setPassword(((await response.json()) as { password: string }).password);
    onDone?.();
    // atualiza a lista atrás do modal; na redefinição nada muda nela e a senha precisa continuar na tela
    if (action !== "reset") router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      {confirming ? (
        <div className="enter border-border flex flex-col gap-3 rounded-2xl border p-4">
          <p>{CONFIRM[confirming]}</p>
          <div className="flex gap-3">
            <Button variant="outline" fullWidth className="h-12 text-base" onPress={() => setConfirming(null)}>
              Cancelar
            </Button>
            <Button
              variant={confirming === "unblock" ? "primary" : "danger"}
              fullWidth
              className="h-12 text-base font-bold"
              isPending={pending}
              onPress={() => run(confirming)}
            >
              {pending ? "Aguarde..." : LABEL[confirming]}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row">
          {([blocked ? "unblock" : "block", "reset"] as const).map((action) => (
            <Button key={action} variant="outline" fullWidth className="h-12 text-base" onPress={() => setConfirming(action)}>
              {LABEL[action]}
            </Button>
          ))}
        </div>
      )}
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      {password && <TemporaryPassword key={password} password={password} />}
    </div>
  );
}
