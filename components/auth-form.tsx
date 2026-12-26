"use client";

import { Button, FieldError, Form, Input, Label, Spinner, TextField } from "@heroui/react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { PasswordField } from "@/components/password-field";
import { authClient } from "@/lib/auth-client";
import { emailProblem, nameProblem, passwordProblem } from "@/lib/auth-rules";

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "E-mail ou senha incorretos.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Já existe uma conta com este e-mail.",
  PASSWORD_TOO_SHORT: "A senha precisa ter pelo menos 8 caracteres.",
  PASSWORD_TOO_LONG: "A senha é longa demais.",
  SIGNUP_CLOSED: "O cadastro ainda não está aberto.",
  ACCOUNT_BLOCKED: "Seu acesso está bloqueado. Fale com o suporte.",
};

// guarda até quando o login está travado, para sobreviver a recarregar a página
const LOCK_KEY = "login-lock";

/** Segundos que faltam para destravar. */
function useLock() {
  const [until, setUntil] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => setUntil(Number(localStorage.getItem(LOCK_KEY)) || 0), []);
  useEffect(() => {
    const tick = () => {
      const left = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setSeconds(left);
      if (!left) clearInterval(timer);
    };
    const timer = setInterval(tick, 250);
    tick();
    return () => clearInterval(timer);
  }, [until]);

  function lock(duration: number) {
    const next = Date.now() + duration * 1000;
    localStorage.setItem(LOCK_KEY, String(next));
    setUntil(next);
    setSeconds(duration);
  }

  return [seconds, lock] as const;
}

/** `order` é o pedido pago que libera o cadastro; `email` é o que foi informado na compra. */
export function AuthForm({
  mode,
  order,
  email: buyerEmail,
  notice,
}: {
  mode: "entrar" | "cadastro";
  order?: string;
  email?: string;
  notice?: string;
}) {
  const isSignUp = mode === "cadastro";
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const [locked, lock] = useLock();
  const blocked = !isSignUp && locked > 0;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (blocked) return;
    // lê os campos antes de travá-los: campo desativado não entra no FormData
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password")).trim();
    setError("");
    setPending(true);
    try {
      const result = isSignUp
        ? await authClient.signUp.email({ name: String(data.get("name")).trim(), email, password, ...{ order } })
        : await authClient.signIn.email({ email, password });
      if (!result.error) return window.location.assign("/simulador");

      const { code, status, message, retryAfter, remaining } = result.error as typeof result.error & {
        retryAfter?: number;
        remaining?: number;
      };
      if (code === "LOGIN_LOCKED" && retryAfter) lock(retryAfter);
      else if (status === 429) setError("Muitas tentativas. Espere um pouco e tente de novo.");
      else if (code === "INVALID_FIELD" && message) setError(message);
      else {
        const text = MESSAGES[code ?? ""] ?? "Não deu certo. Confira os dados e tente de novo.";
        const left = remaining === 1 ? "Resta 1 tentativa" : `Restam ${remaining} tentativas`;
        setError(remaining ? `${text} ${left} antes de uma pausa.` : text);
      }
    } catch {
      setError("Sem conexão. Confira a internet e tente de novo.");
    }
    setPending(false);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 pt-2 text-center">
        <BrandLogo variant="horizontal" href="/" className="h-10 w-auto" />
        <p className="text-muted text-sm">Simulador de recria e engorda</p>
      </div>

      <section className="bg-surface flex flex-col gap-5 rounded-3xl p-6 shadow-sm ring-1 ring-black/5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold">{isSignUp ? "Criar sua conta" : "Entrar na conta"}</h1>
          <p className="text-muted text-sm">
            {isSignUp ? "Pagamento aprovado. Crie sua senha para acessar o simulador." : "Use o mesmo e-mail e senha cadastrados na sua compra."}
          </p>
        </div>

        {notice && (
          <p role="status" className="font-semibold text-green-800">
            {notice}
          </p>
        )}

        <Form className="flex flex-col gap-4" method="post" onSubmit={onSubmit}>
          {isSignUp && (
            <TextField isRequired isDisabled={pending} name="name" validate={(value) => nameProblem(value) ?? true}>
              <Label>Seu nome</Label>
              <Input autoComplete="name" className="h-12 text-base" />
              <FieldError />
            </TextField>
          )}
          <TextField
            isRequired
            isDisabled={pending}
            isReadOnly={!!buyerEmail}
            defaultValue={buyerEmail}
            name="email"
            type="email"
            validate={(value) => emailProblem(value) ?? true}
          >
            <Label>E-mail</Label>
            <Input autoComplete="email" className="h-12 text-base" />
            <FieldError />
          </TextField>
          <PasswordField
            name="password"
            label="Senha"
            isNew={isSignUp}
            isDisabled={pending}
            validate={isSignUp ? (value) => passwordProblem(value) ?? true : undefined}
          />
          {!isSignUp && (
            <Link href="/esqueci-senha" className="text-muted hover:text-foreground -mt-2 self-end py-1 text-sm underline underline-offset-4">
              Esqueci minha senha
            </Link>
          )}
          {blocked && (
            <p role="alert" className="enter text-danger font-semibold">
              Muitas tentativas. O login está pausado, espere o tempo acabar.
            </p>
          )}
          {error && !blocked && (
            <p role="alert" className="enter text-danger font-semibold">
              {error}
            </p>
          )}
          <Button type="submit" fullWidth className="mt-1 h-12 text-base font-bold" isPending={pending} isDisabled={blocked}>
            {pending && <Spinner color="current" size="sm" />}
            {pending ? "Aguarde..." : blocked ? `Aguarde ${locked} s` : isSignUp ? "Criar conta" : "Entrar"}
          </Button>
        </Form>
      </section>

      <Link href={isSignUp ? "/entrar" : "/comprar"} className="text-muted hover:text-foreground py-2 text-center text-sm underline underline-offset-4">
        {isSignUp ? "Já tenho conta — entrar" : "Ainda não tenho conta — comprar acesso"}
      </Link>
    </div>
  );
}
