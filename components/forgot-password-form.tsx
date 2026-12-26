"use client";

import { Button, FieldError, Form, Input, Label, Spinner, TextField } from "@heroui/react";
import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/auth-card";
import { authClient } from "@/lib/auth-client";
import { emailProblem, RESET_LINK_MINUTES } from "@/lib/auth-rules";

export function ForgotPasswordForm({ expired }: { expired: boolean }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    setError("");
    setPending(true);
    const result = await authClient.requestPasswordReset({ email }).catch(() => null);
    setPending(false);
    if (!result) return setError("Sem conexão. Confira a internet e tente de novo.");
    if (result.error) {
      return setError(result.error.status === 429 ? "Muitos pedidos. Espere um minuto e tente de novo." : "Não deu certo. Tente de novo.");
    }
    setSentTo(email);
  }

  return (
    <AuthCard title="Redefinir senha" text="Informe o e-mail da sua conta. Enviaremos um link para criar uma nova senha.">
      {sentTo ? (
        // a mesma resposta para qualquer e-mail: a tela não revela quem tem conta
        <p role="status" className="enter font-semibold text-green-800">
          Se houver uma conta com {sentTo}, o link chega em instantes e vale por {RESET_LINK_MINUTES} minutos. Olhe também o spam.
        </p>
      ) : (
        <Form className="flex flex-col gap-4" method="post" onSubmit={onSubmit}>
          {expired && !error && (
            <p role="alert" className="text-danger font-semibold">
              Este link não vale mais. Peça um novo.
            </p>
          )}
          <TextField isRequired isDisabled={pending} name="email" type="email" validate={(value) => emailProblem(value) ?? true}>
            <Label>E-mail</Label>
            <Input autoComplete="email" className="h-12 text-base" />
            <FieldError />
          </TextField>
          {error && (
            <p role="alert" className="enter text-danger font-semibold">
              {error}
            </p>
          )}
          <Button type="submit" fullWidth className="mt-1 h-12 text-base font-bold" isPending={pending}>
            {pending && <Spinner color="current" size="sm" />}
            {pending ? "Aguarde..." : "Enviar link"}
          </Button>
        </Form>
      )}
    </AuthCard>
  );
}
