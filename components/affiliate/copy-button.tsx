"use client";

import { Button } from "@heroui/react";
import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button className="h-12 text-base font-bold" onPress={() => navigator.clipboard.writeText(text).then(() => setCopied(true))}>
      {copied ? "Link copiado" : "Copiar link"}
    </Button>
  );
}
