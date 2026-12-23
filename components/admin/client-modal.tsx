"use client";

import { Modal } from "@heroui/react";
import { useCallback, useEffect, useState } from "react";
import { dateTime } from "@/lib/date";
import { ClientActions } from "./client-actions";

type Details = {
  client: { id: string; name: string; email: string; createdAt: string; lastAccessAt: string | null; blockedAt: string | null };
};

const when = (date: string | null) => dateTime(date ? new Date(date) : null);

/** Monte com key={id}: cada cliente começa do zero. */
export function ClientModal({ id, name, onClose }: { id: string; name: string; onClose: () => void }) {
  const [details, setDetails] = useState<Details | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    const response = await fetch(`/api/admin/clients/${id}`, { cache: "no-store" }).catch(() => null);
    const body = response?.ok ? ((await response.json().catch(() => null)) as Details | null) : null;
    setFailed(!body);
    if (body) setDetails(body);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const client = details?.client;

  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && onClose()}>
      <Modal.Container scroll="inside" size="lg">
        <Modal.Dialog>
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>
            <Modal.Heading className="pr-8 text-2xl font-bold break-words">{client?.name ?? name}</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="flex flex-col gap-4">
            {failed && (
              <p role="alert" className="text-red-700">
                Não foi possível carregar os dados. Feche e tente de novo.
              </p>
            )}
            {!details && !failed && <p className="text-muted">Carregando...</p>}
            {client && (
              <>
                <div className="flex flex-col gap-1">
                  <p className="break-all">{client.email}</p>
                  <p className={client.blockedAt ? "font-semibold text-red-700" : "font-semibold text-green-800"}>
                    {client.blockedAt ? `Bloqueado em ${when(client.blockedAt)}` : "Acesso liberado"}
                  </p>
                  <p className="text-muted text-sm">
                    Cadastro: {when(client.createdAt)} · Último acesso: {when(client.lastAccessAt)}
                  </p>
                </div>
                <ClientActions id={client.id} blocked={!!client.blockedAt} onDone={load} />
              </>
            )}
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
