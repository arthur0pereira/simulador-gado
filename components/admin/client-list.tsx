"use client";

import { useState } from "react";
import { dateTime } from "@/lib/date";
import { ClientModal } from "./client-modal";

type Client = {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  lastAccessAt: Date | null;
  blockedAt: Date | null;
  simulations: number;
};

export function ClientList({ clients }: { clients: Client[] }) {
  const [selected, setSelected] = useState<Client | null>(null);

  return (
    <>
      <ul className="flex flex-col gap-3">
        {clients.map((client) => (
          <li key={client.id}>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setSelected(client)}
              className="lift bg-surface flex w-full cursor-pointer flex-col text-left gap-2 rounded-2xl p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <span className="flex min-w-0 flex-col">
                <span className="font-bold break-words">
                  {client.name}
                  {client.blockedAt && <span className="ml-2 text-sm font-semibold text-red-700">Bloqueado</span>}
                </span>
                <span className="text-muted text-sm break-all">{client.email}</span>
              </span>
              <span className="text-muted flex shrink-0 flex-col text-sm sm:text-right">
                <span>Último acesso: {dateTime(client.lastAccessAt)}</span>
                <span>
                  Cadastro: {dateTime(client.createdAt)} · {client.simulations}{" "}
                  {client.simulations === 1 ? "simulação" : "simulações"}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {selected && <ClientModal key={selected.id} id={selected.id} name={selected.name} onClose={() => setSelected(null)} />}
    </>
  );
}
