import type { Metadata } from "next";
import Link from "next/link";
import { AffiliateForm } from "@/components/admin/affiliate-form";
import { requireAdminPage } from "@/lib/admin";
import { listAffiliates } from "@/lib/affiliates";
import { brl } from "@/lib/format";

export const metadata: Metadata = {
  title: "Afiliados",
};

export const dynamic = "force-dynamic";

export default async function Afiliados() {
  await requireAdminPage();
  const affiliates = await listAffiliates();

  return (
    <>
      <h1 className="text-2xl font-bold">Afiliados</h1>
      <AffiliateForm />
      {!affiliates.length && <p className="text-muted">Ainda não há afiliados.</p>}
      <ul className="flex flex-col gap-3">
        {affiliates.map((item) => (
          <li key={item.id}>
            <Link
              href={`/admin/afiliados/${item.id}`}
              className="lift bg-surface flex flex-col gap-2 rounded-2xl p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <span className="flex min-w-0 flex-col">
                <span className="font-bold break-words">
                  {item.name}
                  {item.pausedAt && <span className="ml-2 text-sm font-semibold text-red-700">Pausado</span>}
                  {item.blockedAt && <span className="ml-2 text-sm font-semibold text-red-700">Bloqueado</span>}
                </span>
                <span className="text-muted text-sm">Código {item.code}</span>
              </span>
              <span className="text-muted flex shrink-0 flex-col text-sm sm:text-right">
                <span>
                  {item.clicks} {item.clicks === 1 ? "clique" : "cliques"} · {item.sales} {item.sales === 1 ? "venda" : "vendas"}
                </span>
                <span>A pagar: {brl(item.due / 100)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
