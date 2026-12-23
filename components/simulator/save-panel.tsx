"use client";

import { Button } from "@heroui/react";
import Link from "next/link";
import { useState } from "react";
import type { Inputs } from "@/lib/simulator";
import { Text } from "./fields";

export type Saved = { id: string; name: string };

export function SavePanel(props: {
  inputs: Inputs;
  saved: Saved | null;
  disabled: boolean;
  onSaved: (saved: Saved) => void;
}) {
  const [name, setName] = useState(props.saved?.name ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const fallback = `Lote de ${new Date().toLocaleDateString("pt-BR")}`;
  const title = name.trim() || fallback;

  /** Com `id`, atualiza a simulação aberta; sem, cria outra. */
  async function save(id?: string) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(id ? `/api/simulations/${id}` : "/api/simulations", {
        method: id ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: title, inputs: props.inputs }),
      });
      if (response.status === 401) return window.location.assign("/entrar");
      // foi excluída em outra tela: salva como nova
      if (response.status === 404 && id) return await save();
      if (response.status === 409) {
        return setMessage({ text: "Limite de simulações atingido. Exclua uma para salvar outra.", error: true });
      }
      if (!response.ok) throw new Error(String(response.status));
      const data = (await response.json()) as { id: string };
      setName(title);
      props.onSaved({ id: data.id, name: title });
      setMessage({ text: "Simulação salva na sua conta." });
    } catch {
      setMessage({ text: "Não foi possível salvar. Confira a internet e tente de novo.", error: true });
    } finally {
      setBusy(false);
    }
  }

  async function pdf() {
    // só no navegador: deixa o gerador de PDF fora do pacote do servidor
    if (import.meta.env.SSR) return;
    setMessage(null);
    try {
      const { downloadPdf } = await import("@/lib/pdf");
      downloadPdf(title, props.inputs);
    } catch {
      setMessage({ text: "Não foi possível gerar o PDF. Tente de novo.", error: true });
    }
  }

  const off = busy || props.disabled;

  return (
    <section className="bg-surface flex flex-col gap-3 rounded-3xl p-5 shadow-sm">
      <h2 className="text-xl font-bold">Salvar simulação</h2>
      <Text label="Nome" value={name} onChange={setName} />
      <Button fullWidth className="h-14 text-lg font-bold" isDisabled={off} onPress={() => save(props.saved?.id)}>
        {busy ? "Salvando..." : props.saved ? "Salvar alterações" : "Salvar"}
      </Button>
      {props.saved && (
        <Button variant="outline" fullWidth className="h-12 text-base" isDisabled={off} onPress={() => save()}>
          Salvar como nova
        </Button>
      )}
      <Button variant="outline" fullWidth className="h-12 text-base" isDisabled={props.disabled} onPress={pdf}>
        Baixar PDF
      </Button>
      <p role="status" className={`text-sm ${message?.error ? "text-red-700" : "text-green-800"}`}>
        {message?.text}
      </p>
      <Link href="/simulacoes" className="text-accent flex min-h-12 items-center justify-center font-semibold">
        Ver minhas simulações
      </Link>
    </section>
  );
}
