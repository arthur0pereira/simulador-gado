"use client";

import { Button } from "@heroui/react";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const [failed, setFailed] = useState(false);
  return (
    <Button
      variant="outline"
      className="h-12 px-5 text-base"
      onPress={async () => {
        const result = await authClient.signOut().catch(() => null);
        if (!result || result.error) return setFailed(true);
        window.location.assign("/entrar");
      }}
    >
      {failed ? "Sem conexão. Sair" : "Sair"}
    </Button>
  );
}
