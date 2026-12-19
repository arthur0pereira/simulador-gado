"use client";

import { Button } from "@heroui/react";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  return (
    <Button
      variant="outline"
      className="h-12 px-5 text-base"
      onPress={async () => {
        await authClient.signOut();
        window.location.assign("/entrar");
      }}
    >
      Sair
    </Button>
  );
}
