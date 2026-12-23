"use client";

import { Button, FieldError, Form, Input, Label, Spinner, TextField } from "@heroui/react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { authClient } from "@/lib/auth-client";

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "E-mail ou senha incorretos.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Já existe uma conta com este e-mail.",
  PASSWORD_TOO_SHORT: "A senha precisa ter pelo menos 8 caracteres.",
  PASSWORD_TOO_LONG: "A senha é longa demais.",
  SIGNUP_CLOSED: "O cadastro ainda não está aberto.",
};

export function AuthForm({ mode }: { mode: "entrar" | "cadastro" }) {
  const isSignUp = mode === "cadastro";
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email"));
    const password = String(data.get("password"));
    setError("");
    setPending(true);
    const result = isSignUp
      ? await authClient.signUp.email({ name: String(data.get("name")), email, password })
      : await authClient.signIn.email({ email, password });
    if (result.error) {
      setError(
        result.error.status === 429
          ? "Muitas tentativas. Espere um pouco e tente de novo."
          : (MESSAGES[result.error.code ?? ""] ?? "Não deu certo. Confira os dados e tente de novo."),
      );
      setPending(false);
      return;
    }
    window.location.assign("/simulador");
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
            {isSignUp
              ? "Preencha seus dados para acessar o simulador."
              : "Use o mesmo e-mail e senha cadastrados na sua compra."}
          </p>
        </div>

        <Form className="flex flex-col gap-4" method="post" onSubmit={onSubmit}>
          {isSignUp && (
            <TextField isRequired name="name">
              <Label>Seu nome</Label>
              <Input autoComplete="name" className="h-12 text-base" />
              <FieldError />
            </TextField>
          )}
          <TextField isRequired name="email" type="email">
            <Label>E-mail</Label>
            <Input autoComplete="email" className="h-12 text-base" />
            <FieldError />
          </TextField>
          <TextField isRequired name="password" type="password" minLength={8}>
            <Label>Senha</Label>
            <Input autoComplete={isSignUp ? "new-password" : "current-password"} className="h-12 text-base" />
            <FieldError />
          </TextField>
          {error && (
            <p role="alert" className="enter text-danger font-semibold">
              {error}
            </p>
          )}
          <Button type="submit" fullWidth className="mt-1 h-12 text-base font-bold" isPending={pending}>
            {pending && <Spinner color="current" size="sm" />}
            {pending ? "Aguarde..." : isSignUp ? "Criar conta" : "Entrar"}
          </Button>
        </Form>
      </section>

      <Link href={isSignUp ? "/entrar" : "/cadastro"} className="text-muted hover:text-foreground py-2 text-center text-sm underline underline-offset-4">
        {isSignUp ? "Já tenho conta — entrar" : "Ainda não tenho conta — criar acesso"}
      </Link>
    </div>
  );
}
