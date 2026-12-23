"use client";

import { Button, Form, Input, Label, TextField } from "@heroui/react";
import { useState, type FormEvent } from "react";

export function PixForm({ pixKey }: { pixKey: string }) {
  const [message, setMessage] = useState({ ok: true, text: "" });
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage({ ok: true, text: "" });
    setPending(true);
    const response = await fetch("/api/affiliate", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
    }).catch(() => null);
    setPending(false);
    setMessage(response?.ok ? { ok: true, text: "Salvo." } : { ok: false, text: "Não foi possível salvar. Tente de novo." });
  }

  return (
    <section className="bg-surface flex flex-col gap-4 rounded-2xl p-5 shadow-sm">
      <h2 className="text-xl font-bold">Onde receber</h2>
      <Form className="flex flex-col gap-4" onSubmit={onSubmit}>
        <TextField name="pixKey" defaultValue={pixKey}>
          <Label>Sua chave Pix</Label>
          <Input autoComplete="off" autoCapitalize="none" className="h-12 text-base" />
        </TextField>
        {message.text && (
          <p role="status" className={message.ok ? "font-semibold text-green-800" : "text-red-700"}>
            {message.text}
          </p>
        )}
        <Button type="submit" className="h-12 self-start px-6 text-base font-bold" isPending={pending}>
          {pending ? "Salvando..." : "Salvar"}
        </Button>
      </Form>
    </section>
  );
}
