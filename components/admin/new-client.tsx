"use client";

import { Button, FieldError, Form, Input, Label, TextField } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { TemporaryPassword } from "./temporary-password";

export function NewClient() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setError("");
    setPassword("");
    setPending(true);
    const response = await fetch("/api/admin/clients", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    }).catch(() => null);
    setPending(false);
    if (!response?.ok) {
      return setError(
        response?.status === 409
          ? "Já existe uma conta com este e-mail."
          : response?.status === 400
            ? "Confira o nome e o e-mail."
            : "Não foi possível criar. Tente de novo.",
      );
    }
    const created = (await response.json()) as { password: string };
    setPassword(created.password);
    form.reset();
    router.refresh();
  }

  if (!open) {
    return (
      <Button className="h-12 self-start px-5 text-base font-bold" onPress={() => setOpen(true)}>
        Novo cliente
      </Button>
    );
  }

  return (
    <section className="enter bg-surface flex flex-col gap-4 rounded-2xl p-5 shadow-sm">
      <h2 className="text-xl font-bold">Novo cliente</h2>
      <Form className="flex flex-col gap-4" onSubmit={onSubmit}>
        <TextField isRequired name="name">
          <Label>Nome</Label>
          <Input autoComplete="off" className="h-12 text-base" />
          <FieldError />
        </TextField>
        <TextField isRequired name="email" type="email">
          <Label>E-mail</Label>
          <Input autoComplete="off" className="h-12 text-base" />
          <FieldError />
        </TextField>
        <div className="flex gap-3">
          <Button variant="outline" fullWidth className="h-12 text-base" onPress={() => setOpen(false)}>
            Fechar
          </Button>
          <Button type="submit" fullWidth className="h-12 text-base font-bold" isPending={pending}>
            {pending ? "Aguarde..." : "Criar conta"}
          </Button>
        </div>
      </Form>
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      {password && <TemporaryPassword key={password} password={password} />}
    </section>
  );
}
