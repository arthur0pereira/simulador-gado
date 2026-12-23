"use client";

import { Button, FieldError, Form, Input, Label, TextField } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function PaymentSettings({ price, handle }: { price: string; handle: string }) {
  const router = useRouter();
  const [message, setMessage] = useState({ ok: true, text: "" });
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage({ ok: true, text: "" });
    setPending(true);
    const response = await fetch("/api/admin/payments", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
    }).catch(() => null);
    setPending(false);
    if (!response?.ok) {
      return setMessage({
        ok: false,
        text: response?.status === 400 ? "Confira o valor (mínimo R$ 1,00) e a InfiniteTag." : "Não foi possível salvar. Tente de novo.",
      });
    }
    setMessage({ ok: true, text: "Salvo." });
    router.refresh();
  }

  return (
    <Form className="flex flex-col gap-4" onSubmit={onSubmit}>
      <TextField isRequired name="price" defaultValue={price}>
        <Label>Valor do acesso (R$)</Label>
        <Input inputMode="decimal" autoComplete="off" className="h-12 text-base" />
        <FieldError />
      </TextField>
      <TextField name="handle" defaultValue={handle}>
        <Label>InfiniteTag, sem o $</Label>
        <Input autoComplete="off" autoCapitalize="none" className="h-12 text-base" />
        <FieldError />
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
  );
}
