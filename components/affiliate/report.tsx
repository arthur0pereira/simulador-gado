import { saleState, type Sale, type SaleState } from "@/lib/affiliate-rules";
import { dateTime } from "@/lib/date";
import { brl } from "@/lib/format";

const money = (cents: number) => brl(cents / 100);

const STATE: Record<SaleState, string> = {
  releasing: "A liberar",
  due: "A pagar",
  paid: "Paga",
  refunded: "Reembolsada, sem comissão",
};

export function Numbers({
  clicks,
  totals,
}: {
  clicks: number;
  totals: { sales: number; releasing: number; due: number; paid: number };
}) {
  const cards = [
    { label: "Cliques", value: clicks.toLocaleString("pt-BR") },
    { label: "Vendas", value: totals.sales.toLocaleString("pt-BR") },
    { label: "A liberar (7 dias)", value: money(totals.releasing) },
    { label: "A pagar", value: money(totals.due) },
    { label: "Já pago", value: money(totals.paid) },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {cards.map((card) => (
        <div key={card.label} className="bg-surface flex flex-col gap-1 rounded-2xl p-4 shadow-sm">
          <dt className="text-muted text-sm">{card.label}</dt>
          <dd className="text-2xl font-extrabold tabular-nums">{card.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Vendas e repasses, sem nenhum dado de quem comprou. */
export function History({
  sales,
  payouts,
}: {
  sales: (Sale & { id: string })[];
  payouts: { id: string; amountCents: number; createdAt: Date }[];
}) {
  const items = sales.flatMap((sale) => {
    const state = saleState(sale);
    return state ? [{ ...sale, state }] : [];
  });
  return (
    <>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Vendas</h2>
        {!items.length && <p className="bg-surface text-muted rounded-2xl p-4 shadow-sm">Nenhuma venda ainda.</p>}
        {items.map((sale) => (
          <article key={sale.id} className="bg-surface flex justify-between gap-3 rounded-2xl p-4 shadow-sm">
            <span className="flex flex-col">
              <span className="font-bold">{dateTime(sale.paidAt)}</span>
              <span className="text-muted text-sm">{STATE[sale.state]}</span>
            </span>
            <span className={`font-bold tabular-nums ${sale.state === "refunded" ? "text-muted line-through" : ""}`}>
              {money(sale.commissionCents)}
            </span>
          </article>
        ))}
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Repasses</h2>
        {!payouts.length && <p className="bg-surface text-muted rounded-2xl p-4 shadow-sm">Nenhum repasse ainda.</p>}
        {payouts.map((item) => (
          <article key={item.id} className="bg-surface flex justify-between gap-3 rounded-2xl p-4 shadow-sm">
            <span>{dateTime(item.createdAt)}</span>
            <span className="font-bold tabular-nums">{money(item.amountCents)}</span>
          </article>
        ))}
      </section>
    </>
  );
}
