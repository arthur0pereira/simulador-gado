import type { Metadata } from "next";
import { ClientList } from "@/components/admin/client-list";
import { NewClient } from "@/components/admin/new-client";
import { requireAdminPage } from "@/lib/admin";
import { LIST_LIMIT, listClients } from "@/lib/clients";

export const metadata: Metadata = {
  title: "Clientes",
};

export const dynamic = "force-dynamic";

export default async function Clientes({ searchParams }: { searchParams: Promise<{ busca?: string }> }) {
  await requireAdminPage();
  const { busca } = await searchParams;
  const search = typeof busca === "string" ? busca : "";
  const clients = await listClients(search);

  return (
    <>
      <h1 className="text-2xl font-bold">Clientes</h1>
      <NewClient />
      <form role="search" className="flex gap-3">
        <input
          type="search"
          name="busca"
          defaultValue={search}
          aria-label="Buscar por nome ou e-mail"
          placeholder="Buscar por nome ou e-mail"
          className="bg-surface border-border h-12 min-w-0 flex-1 rounded-2xl border px-4"
        />
        <button type="submit" className="lift bg-accent text-accent-foreground h-12 rounded-full px-5 font-bold">
          Buscar
        </button>
      </form>
      {clients.length ? (
        <ClientList clients={clients} />
      ) : (
        <p className="text-muted">{search ? "Nenhum cliente encontrado." : "Ainda não há clientes."}</p>
      )}
      {clients.length === LIST_LIMIT && (
        <p className="text-muted text-sm">Mostrando os {LIST_LIMIT} mais recentes. Use a busca para achar os outros.</p>
      )}
    </>
  );
}
