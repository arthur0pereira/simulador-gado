"use client";

import { useState } from "react";
import { RefundButton } from "./refund-button";
import { dateTime } from "@/lib/date";
import { brl } from "@/lib/format";

export type PaymentRecord = {
  id: string;
  email: string;
  amountCents: number;
  method: "pix" | "card" | null;
  status: "pending" | "paid" | "refunded";
  date: Date;
  affiliate: string | null;
};

const STATUS = {
  pending: { label: "Aguardando", icon: "…", color: "text-muted" },
  paid: { label: "Pago", icon: "✓", color: "text-green-800" },
  refunded: { label: "Reembolsado", icon: "↩", color: "text-red-700" },
};
const METHOD = { pix: "Pix", card: "Cartão" };
const FILTERS = [
  { key: "all", label: "Todos" },
  { key: "paid", label: "Pagos" },
  { key: "pending", label: "Aguardando" },
  { key: "refunded", label: "Reembolsados" },
] as const;

export function PaymentRecords({ records }: { records: PaymentRecord[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const shown = records.filter((item) => filter === "all" || item.status === filter);

  return (
    <>
      <div role="group" aria-label="Situação" className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={item.key === filter}
            onClick={() => setFilter(item.key)}
            className="bg-surface aria-pressed:bg-accent aria-pressed:text-accent-foreground focus-visible:outline-accent min-h-12 cursor-pointer rounded-full px-4 font-semibold shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {item.label}
          </button>
        ))}
      </div>
      {!shown.length && <p className="bg-surface text-muted rounded-2xl p-4 shadow-sm">Nenhum registro aqui.</p>}
      {shown.map((item) => (
        <article key={item.id} className="bg-surface flex flex-col gap-1 rounded-2xl p-4 shadow-sm">
          <p className="flex justify-between gap-3 font-bold">
            <span className="min-w-0 break-all">{item.email}</span>
            <span className="shrink-0 tabular-nums">{brl(item.amountCents / 100)}</span>
          </p>
          <p className="text-muted text-sm">
            <span className={`font-semibold ${STATUS[item.status].color}`}>
              <span aria-hidden="true">{STATUS[item.status].icon} </span>
              {STATUS[item.status].label}
            </span>
            {item.method && ` · ${METHOD[item.method]}`} · {dateTime(item.date)}
            {item.affiliate && ` · indicação de ${item.affiliate}`}
          </p>
          {item.status === "paid" && <RefundButton id={item.id} />}
        </article>
      ))}
    </>
  );
}
