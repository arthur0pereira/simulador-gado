"use client";

import { Button } from "@heroui/react";
import { useEffect } from "react";
import { reportError } from "@/components/error-reporter";

export default function ErrorScreen({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => reportError(error), [error]);
  return (
    <div className="flex flex-col gap-4 py-8 text-center">
      <h1 className="text-2xl font-bold">Algo deu errado</h1>
      <p className="text-muted">Já registramos o problema. Tente de novo.</p>
      <Button className="h-12 text-base font-bold" onPress={reset}>
        Tentar de novo
      </Button>
    </div>
  );
}
