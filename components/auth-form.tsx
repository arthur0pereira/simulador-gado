"use client";

import { Button, FieldError, Form, Input, Label, Spinner, TextField } from "@heroui/react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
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
    <>
      <h1 className="text-3xl font-bold">{isSignUp ? "Criar conta" : "Entrar"}</h1>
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
        <Button type="submit" fullWidth className="h-12 text-base" isPending={pending}>
          {pending && <Spinner color="current" size="sm" />}
          {pending ? "Aguarde..." : isSignUp ? "Criar conta" : "Entrar"}
        </Button>
      </Form>
      <Link href={isSignUp ? "/entrar" : "/cadastro"} className="py-3 text-center underline">
        {isSignUp ? "Já tenho conta" : "Ainda não tenho conta"}
      </Link>
    </>
  );
}
