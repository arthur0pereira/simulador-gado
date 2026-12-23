"use client";

import { Button } from "@heroui/react";
import { useState } from "react";

export function TemporaryPassword({ password }: { password: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div role="status" className="enter border-border flex flex-col gap-2 rounded-2xl border p-4">
      <p>Senha provisória. Copie e envie à pessoa agora: ela não aparece de novo.</p>
      <p className="text-2xl font-bold tracking-wide break-all select-all">{password}</p>
      <Button
        variant="outline"
        className="h-12 text-base"
        onPress={() => navigator.clipboard.writeText(password).then(() => setCopied(true))}
      >
        {copied ? "Copiada" : "Copiar senha"}
      </Button>
    </div>
  );
}
