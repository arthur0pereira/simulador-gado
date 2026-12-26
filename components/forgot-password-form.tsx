"use client";

import { Button, FieldError, Form, Input, Label, Spinner, TextField } from "@heroui/react";
import { useEffect, useState, type FormEvent } from "react";
import { AuthCard } from "@/components/auth-card";
import { authClient } from "@/lib/auth-client";
import { emailProblem } from "@/lib/auth-rules";

// o que o servidor disse sobre cada e-mail: quantos envios sobram e quando aceita o próximo
type Limit = { remaining: number; until: number };

const waitText = (seconds: number) => (seconds > 90 ? `${Math.ceil(seconds / 60)} min` : `${seconds} s`);

export function ForgotPasswordForm({ expired }: { expired: boolean }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [limits, setLimits] = useState<Record<string, Limit>>({});
  const [now, setNow] = useState(0);

  const key = email.trim().toLowerCase();
  const limit = limits[key];
  const seconds = limit ? Math.max(0, Math.ceil((limit.until - now) / 1000)) : 0;

  useEffect(() => {
    if (!seconds) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [seconds > 0]);

  function setLimit(remaining: number, retryAfter: number) {
    const at = Date.now();
    setNow(at);
    setLimits((all) => ({ ...all, [key]: { remaining, until: at + retryAfter * 1000 } }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (seconds) return;
    setError("");
    setPending(true);
    const result = await authClient.requestPasswordReset({ email: email.trim() }).catch(() => null);
    setPending(false);
    if (!result) return setError("Sem conexão. Confira a internet e tente de novo.");
    if (result.error) {
      const { code, status, retryAfter, remaining } = result.error as typeof result.error & { retryAfter?: number; remaining?: number };
      // recarregar a página não zera o limite: o servidor avisa quanto falta
      if (code === "RESET_WAIT" && retryAfter) return setLimit(remaining ?? 0, retryAfter);
      return setError(status === 429 ? "Muitos pedidos. Espere um minuto e tente de novo." : "Não deu certo. Tente de novo.");
    }
    const { remaining, retryAfter } = result.data as unknown as { remaining: number; retryAfter: number };
    setSentTo(key);
    setLimit(remaining, retryAfter);
  }

  const blocked = seconds > 0;
  const label = blocked
    ? limit.remaining
      ? `Reenviar em ${waitText(seconds)}`
      : `Tente de novo em ${waitText(seconds)}`
    : key === sentTo && sentTo
      ? "Reenviar link"
      : "Enviar link";

  return (
    <AuthCard title="Redefinir senha" text="Informe o e-mail da sua conta. Enviaremos um link para criar uma nova senha.">
      <Form className="flex flex-col gap-4" method="post" onSubmit={onSubmit}>
        {expired && !sentTo && !error && (
          <p role="alert" className="text-danger font-semibold">
            Este link não vale mais. Peça um novo.
          </p>
        )}
        <TextField
          isRequired
          isDisabled={pending}
          name="email"
          type="email"
          value={email}
          onChange={setEmail}
          validate={(value) => emailProblem(value) ?? true}
        >
          <Label>E-mail</Label>
          <Input autoComplete="email" className="h-12 text-base" />
          <FieldError />
        </TextField>
        {sentTo && (
          <p role="status" className="enter flex items-center gap-2 font-semibold text-green-800">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="size-5 shrink-0" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
            E-mail enviado
          </p>
        )}
        {limit && (
          <p className="text-muted text-sm">
            {limit.remaining === 0
              ? blocked
                ? "Você chegou ao limite de envios para este e-mail."
                : "Você já pode pedir um novo link."
              : `Não chegou? Você ainda pode reenviar ${limit.remaining === 1 ? "1 vez" : `${limit.remaining} vezes`}.`}
          </p>
        )}
        {error && (
          <p role="alert" className="enter text-danger font-semibold">
            {error}
          </p>
        )}
        <Button type="submit" fullWidth className="mt-1 h-12 text-base font-bold tabular-nums" isPending={pending} isDisabled={blocked}>
          {pending && <Spinner color="current" size="sm" />}
          {pending ? "Aguarde..." : label}
        </Button>
      </Form>
    </AuthCard>
  );
}
