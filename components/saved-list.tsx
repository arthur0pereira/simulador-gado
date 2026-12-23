"use client";

import { AlertDialog, Button } from "@heroui/react";
import Link from "next/link";
import { useState } from "react";
import { brl } from "@/lib/format";
import { parseInputs } from "@/lib/inputs";
import { buildReport } from "@/lib/report";

export type SavedItem = { id: string; name: string; date: string; inputs: unknown };

export function SavedList({ items }: { items: SavedItem[] }) {
  const [list, setList] = useState(items);
  const [target, setTarget] = useState<SavedItem | null>(null);
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [error, setError] = useState("");

  function askRemove(item: SavedItem) {
    setTarget(item);
    setDeleteError("");
    setOpen(true);
  }

  async function remove(id: string) {
    setDeleteError("");
    setDeleting(true);
    const response = await fetch(`/api/simulations/${id}`, { method: "DELETE" }).catch(() => null);
    if (response?.status === 401) return window.location.assign("/entrar");
    setDeleting(false);
    // 404: já tinha sido excluída em outra tela
    if (!response || (!response.ok && response.status !== 404)) return setDeleteError("Não foi possível excluir. Tente de novo.");
    setOpen(false);
    setList((current) => current.filter((item) => item.id !== id));
  }

  async function pdf(item: SavedItem) {
    // só no navegador: deixa o gerador de PDF fora do pacote do servidor
    if (import.meta.env.SSR) return;
    setError("");
    try {
      const { downloadPdf } = await import("@/lib/pdf");
      downloadPdf(item.name, parseInputs(item.inputs));
    } catch {
      setError("Não foi possível gerar o PDF. Tente de novo.");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {!list.length && <p className="text-muted">Nenhuma simulação salva. Faça uma simulação e toque em “Salvar” no resultado.</p>}
      <p role="alert" className="text-red-700 empty:hidden">
        {error}
      </p>
      {list.map((item) => {
        const report = buildReport(parseInputs(item.inputs));
        return (
          <article key={item.id} className="bg-surface flex flex-col gap-3 rounded-3xl p-5 shadow-sm">
            <div>
              <h2 className="text-xl font-bold break-words">{item.name}</h2>
              <p className="text-muted text-sm">Salva em {item.date}</p>
            </div>
            <div>
              <p className={`text-2xl font-extrabold ${report.profit < 0 ? "text-red-700" : "text-green-800"}`}>{report.total}</p>
              <p className="text-sm">{report.verdict}</p>
            </div>
            <Link
              href={`/simulador?abrir=${item.id}`}
              className="lift bg-accent text-accent-foreground flex h-12 items-center justify-center rounded-full font-bold"
            >
              Abrir
            </Link>
            <div className="flex gap-3">
              <Button variant="outline" fullWidth className="h-12 text-base" onPress={() => pdf(item)}>
                Baixar PDF
              </Button>
              <Button variant="outline" fullWidth className="h-12 text-base" onPress={() => askRemove(item)}>
                Excluir
              </Button>
            </div>
          </article>
        );
      })}
      <AlertDialog.Backdrop isOpen={open} onOpenChange={(next) => !deleting && setOpen(next)} isDismissable isKeyboardDismissDisabled={false}>
        <AlertDialog.Container placement="center">
          <AlertDialog.Dialog className="sm:max-w-[400px]">
            <AlertDialog.Header>
              <AlertDialog.Heading className="text-2xl font-bold">Excluir simulação?</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body className="empty:hidden">
              {deleteError && (
                <p role="alert" className="text-red-700">
                  {deleteError}
                </p>
              )}
            </AlertDialog.Body>
            <AlertDialog.Footer className="flex-row justify-end gap-2">
              <Button variant="outline" size="sm" isDisabled={deleting} onPress={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button variant="danger" size="sm" isDisabled={deleting} onPress={() => target && remove(target.id)}>
                {deleting ? "Excluindo…" : "Excluir"}
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </div>
  );
}
