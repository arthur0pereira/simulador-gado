"use client";

import { Button, FieldError, Form, Input, Label, TextArea, TextField } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { TemporaryPassword } from "./temporary-password";

type Fields = { id: string; name: string; phone: string; pixKey: string; rate: string; notes: string };

const ERRORS: Record<string, string> = {
  invalid: "Confira o nome, o e-mail e a comissão (de 0 a 100).",
  exists: "Este e-mail já é de um afiliado.",
  admin: "O e-mail do administrador não pode ser afiliado.",
};

/** Sem "affiliate" cadastra um novo; com ele, edita. */
export function AffiliateForm({ affiliate }: { affiliate?: Fields }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState({ ok: true, text: "" });
  const [created, setCreated] = useState<{ id: string; password: string | null } | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setMessage({ ok: true, text: "" });
    setCreated(null);
    setPending(true);
    const response = await fetch(affiliate ? `/api/admin/affiliates/${affiliate.id}` : "/api/admin/affiliates", {
      method: affiliate ? "PUT" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    }).catch(() => null);
    setPending(false);
    if (!response?.ok) {
      const body = (await response?.json().catch(() => null)) as { error?: string } | null;
      return setMessage({ ok: false, text: ERRORS[body?.error ?? ""] ?? "Não foi possível salvar. Tente de novo." });
    }
    if (affiliate) setMessage({ ok: true, text: "Salvo." });
    else {
      setCreated((await response.json()) as { id: string; password: string | null });
      form.reset();
    }
    router.refresh();
  }

  if (!open) {
    return (
      <Button
        variant={affiliate ? "outline" : "primary"}
        className="h-12 self-start px-5 text-base font-bold"
        onPress={() => setOpen(true)}
      >
        {affiliate ? "Editar dados" : "Novo afiliado"}
      </Button>
    );
  }

  return (
    <section className="enter bg-surface flex flex-col gap-4 rounded-2xl p-5 shadow-sm">
      <h2 className="text-xl font-bold">{affiliate ? "Editar dados" : "Novo afiliado"}</h2>
      <Form className="flex flex-col gap-4" onSubmit={onSubmit}>
        <TextField isRequired name="name" defaultValue={affiliate?.name}>
          <Label>Nome</Label>
          <Input autoComplete="off" className="h-12 text-base" />
          <FieldError />
        </TextField>
        {!affiliate && (
          <TextField isRequired name="email" type="email">
            <Label>E-mail (é o login)</Label>
            <Input autoComplete="off" className="h-12 text-base" />
            <FieldError />
          </TextField>
        )}
        <TextField name="phone" type="tel" defaultValue={affiliate?.phone}>
          <Label>WhatsApp</Label>
          <Input autoComplete="off" className="h-12 text-base" />
        </TextField>
        <TextField name="pixKey" defaultValue={affiliate?.pixKey}>
          <Label>Chave Pix</Label>
          <Input autoComplete="off" autoCapitalize="none" className="h-12 text-base" />
        </TextField>
        <TextField isRequired name="rate" defaultValue={affiliate?.rate ?? "20"}>
          <Label>Comissão (%)</Label>
          <Input inputMode="decimal" autoComplete="off" className="h-12 text-base" />
          <FieldError />
        </TextField>
        <TextField name="notes" defaultValue={affiliate?.notes}>
          <Label>Observações (só você vê)</Label>
          <TextArea rows={3} className="text-base" />
        </TextField>
        <div className="flex gap-3">
          <Button variant="outline" fullWidth className="h-12 text-base" onPress={() => setOpen(false)}>
            Fechar
          </Button>
          <Button type="submit" fullWidth className="h-12 text-base font-bold" isPending={pending}>
            {pending ? "Aguarde..." : affiliate ? "Salvar" : "Cadastrar"}
          </Button>
        </div>
      </Form>
      {message.text && (
        <p role="status" className={message.ok ? "font-semibold text-green-800" : "text-red-700"}>
          {message.text}
        </p>
      )}
      {created && (
        <>
          {created.password ? (
            <TemporaryPassword key={created.password} password={created.password} />
          ) : (
            <p role="status" className="font-semibold text-green-800">
              Este e-mail já tinha conta. Ela ganhou o painel de afiliado e a senha não mudou.
            </p>
          )}
          <Button
            variant="outline"
            className="h-12 text-base"
            onPress={() => router.push(`/admin/afiliados/${created.id}`)}
          >
            Abrir a ficha
          </Button>
        </>
      )}
    </section>
  );
}
