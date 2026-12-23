import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SavedList } from "@/components/saved-list";
import { isAdminEmail } from "@/lib/admin-account";
import { getAuth } from "@/lib/auth";
import { listSimulations } from "@/lib/simulations";

export const metadata: Metadata = {
  title: "Minhas simulações",
};

export const dynamic = "force-dynamic";

export default async function Simulacoes() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/entrar");
  if (isAdminEmail(session.user.email)) redirect("/admin");

  const items = (await listSimulations(session.user.id)).map((row) => ({
    id: row.id,
    name: row.name,
    date: row.updatedAt.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }),
    inputs: row.inputs,
  }));

  return (
    <>
      <h1 className="text-2xl font-bold">Minhas simulações</h1>
      <SavedList items={items} />
    </>
  );
}
