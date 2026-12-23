import type { Metadata } from "next";
import Link from "next/link";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { ClientList } from "@/components/admin/client-list";
import { PeriodNav } from "@/components/admin/period-nav";
import { requireAdminPage } from "@/lib/admin";
import { listClients, stats } from "@/lib/clients";
import { parsePeriod, periodStart } from "@/lib/period";

export const metadata: Metadata = {
  title: "Painel",
};

export const dynamic = "force-dynamic";

// desenhos dos ícones dos cards, em traço sobre uma grade de 24 x 24
const ICONS = {
  // duas pessoas
  clients: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M5 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  // triângulo de alerta
  error: "M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.7 3.86a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01",
};

export default async function Painel({ searchParams }: { searchParams: Promise<{ periodo?: string }> }) {
  await requireAdminPage();
  const period = parsePeriod((await searchParams).periodo);
  const since = periodStart(period);
  const [totals, clients] = await Promise.all([stats(since), listClients("", since)]);
  const cards = [
    { label: "Clientes cadastrados", value: totals.clients, href: "/admin/clientes", icon: ICONS.clients, color: "text-accent" },
    {
      label: "Erros não vistos",
      value: totals.errors,
      href: "/admin/erros",
      icon: ICONS.error,
      // vermelho só quando há o que olhar
      color: totals.errors ? "text-red-700" : "text-muted",
    },
  ];

  return (
    <>
      <AutoRefresh />
      <h1 className="text-2xl font-bold">Visão geral</h1>
      <PeriodNav path="/admin" period={period} />
      <dl className="grid gap-3 sm:grid-cols-2">
        {cards.map((card) => (
          <div key={card.label} className="bg-surface relative flex flex-col gap-1 rounded-2xl p-4 shadow-sm">
            <dt className="text-muted flex items-center justify-between gap-2 text-sm">
              <Link href={card.href} className="after:absolute after:inset-0">
                {card.label}
              </Link>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`${card.color} size-7 shrink-0`}
              >
                <path d={card.icon} />
              </svg>
            </dt>
            <dd className={`${card.color} text-5xl font-extrabold tabular-nums`}>{card.value.toLocaleString("pt-BR")}</dd>
          </div>
        ))}
      </dl>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Últimos cadastros</h2>
        {clients.length ? <ClientList clients={clients.slice(0, 5)} /> : <p className="text-muted">{since ? "Nenhum cadastro nesse período." : "Ainda não há clientes."}</p>}
      </section>
    </>
  );
}
