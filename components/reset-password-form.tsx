"use client";

import { Button, Form, Spinner } from "@heroui/react";
import { useState, type FormEvent } from "react";
import { AuthCard } from "@/components/auth-card";
import { PasswordField } from "@/components/password-field";
import { authClient } from "@/lib/auth-client";
import { passwordProblem } from "@/lib/auth-rules";

export function ResetPasswordForm({ token }: { token: string }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // lê os campos antes de travá-los: campo desativado não entra no FormData
    const data = new FormData(event.currentTarget);
    const newPassword = String(data.get("password")).trim();
    if (newPassword !== String(data.get("confirmation")).trim()) return setError("As duas senhas estão diferentes.");
    setError("");
    setPending(true);
    const result = await authClient.resetPassword({ newPassword, token }).catch(() => null);
    if (result && !result.error) return window.location.assign("/entrar?senha=nova");
    if (result?.error?.code === "INVALID_TOKEN") return window.location.assign("/esqueci-senha?link=invalido");
    setPending(false);
    if (!result) return setError("Sem conexão. Confira a internet e tente de novo.");
    const { code, status, message } = result.error;
    if (status === 429) setError("Muitas tentativas. Espere um pouco e tente de novo.");
    else setError(code === "INVALID_FIELD" && message ? message : "Não deu certo. Tente de novo.");
  }

  return (
    <AuthCard title="Criar nova senha" text="Depois de salvar, os aparelhos conectados com a senha antiga saem da conta.">
      <Form className="flex flex-col gap-4" method="post" onSubmit={onSubmit}>
        <PasswordField name="password" label="Nova senha" isNew isDisabled={pending} validate={(value) => passwordProblem(value) ?? true} />
        <PasswordField name="confirmation" label="Repita a nova senha" isNew hint={false} isDisabled={pending} />
        {error && (
          <p role="alert" className="enter text-danger font-semibold">
            {error}
          </p>
        )}
        <Button type="submit" fullWidth className="mt-1 h-12 text-base font-bold" isPending={pending}>
          {pending && <Spinner color="current" size="sm" />}
          {pending ? "Aguarde..." : "Salvar nova senha"}
        </Button>
      </Form>
    </AuthCard>
  );
}
