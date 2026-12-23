"use client";

import { Button, FieldError, Form, Input, Label, Spinner, TextField } from "@heroui/react";
import { useState, type FormEvent } from "react";
import { emailProblem } from "@/lib/auth-rules";

const MESSAGES: Record<string, string> = {
  has_account: "Este e-mail já tem acesso. Entre com sua senha.",
  already_paid: "Já existe um pagamento aprovado neste e-mail. Procure o link de cadastro na sua caixa de entrada ou fale com o suporte.",
  too_many: "Muitas tentativas com este e-mail. Espere um pouco e tente de novo.",
  invalid: "Confira o e-mail.",
};

export function BuyForm({ price }: { price: string }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    setError("");
    setPending(true);
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    const body = (await response?.json().catch(() => null)) as { url?: string; error?: string } | null | undefined;
    if (response?.ok && body?.url) return window.location.assign(body.url);
    setError(MESSAGES[body?.error ?? ""] ?? "Não foi possível abrir o pagamento. Tente de novo.");
    setPending(false);
  }

  return (
    <Form className="flex flex-col gap-4" method="post" onSubmit={onSubmit}>
      <TextField isRequired isDisabled={pending} name="email" type="email" validate={(value) => emailProblem(value) ?? true}>
        <Label>Seu e-mail</Label>
        <Input autoComplete="email" className="h-12 text-base" />
        <FieldError />
      </TextField>
      {error && (
        <p role="alert" className="enter text-danger font-semibold">
          {error}
        </p>
      )}
      <Button type="submit" fullWidth className="h-13 text-base font-bold" isPending={pending}>
        {pending && <Spinner color="current" size="sm" />}
        {pending ? "Abrindo o pagamento..." : `Pagar ${price}`}
      </Button>
    </Form>
  );
}
