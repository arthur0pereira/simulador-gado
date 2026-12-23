"use client";

import { useState } from "react";
import type { Bar } from "@/lib/finance-rules";
import { brl } from "@/lib/format";

const vendas = (count: number) => `${count} ${count === 1 ? "venda" : "vendas"}`;

/** Barras do valor recebido. Passar o mouse ou tocar numa barra mostra o dia. */
export function RevenueChart({ bars, unit }: { bars: Bar[]; unit: "dia" | "mês" }) {
  const [picked, setPicked] = useState<string | null>(null);
  const max = Math.max(...bars.map((bar) => bar.cents));
  const best = bars.find((bar) => bar.cents === max)!;
  // a barra escolhida manda no texto de cima; sem escolha, mostra a melhor
  const shown = bars.find((bar) => bar.key === picked) ?? best;

  if (!max) return <p className="text-muted py-10 text-center">Nenhum pagamento recebido nesse período.</p>;

  return (
    <div className="flex flex-col gap-3">
      <p aria-live="polite" className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-muted text-sm">{picked ? shown.label : `Melhor ${unit}: ${shown.label}`}</span>
        <span className="font-bold tabular-nums">{brl(shown.cents / 100)}</span>
        <span className="text-muted text-sm">{vendas(shown.sales)}</span>
      </p>
      <div className="border-border flex h-40 items-stretch gap-0.5 border-b" onPointerLeave={() => setPicked(null)}>
        {bars.map((bar) => (
          <button
            key={bar.key}
            type="button"
            aria-label={`${bar.label}: ${brl(bar.cents / 100)}, ${vendas(bar.sales)}`}
            onPointerEnter={() => setPicked(bar.key)}
            onFocus={() => setPicked(bar.key)}
            onClick={() => setPicked(bar.key)}
            className="focus-visible:outline-accent hover:bg-default flex min-w-0 flex-1 cursor-pointer items-end justify-center rounded-t focus-visible:outline-2"
          >
            <span
              className={`bg-accent w-full max-w-6 rounded-t transition-[height,opacity] duration-300 ${picked && picked !== bar.key ? "opacity-45" : ""}`}
              style={{ height: bar.cents ? `max(4px, ${(bar.cents / max) * 100}%)` : 0 }}
            />
          </button>
        ))}
      </div>
      <p aria-hidden="true" className="text-muted flex justify-between text-xs tabular-nums">
        <span>{bars[0].label}</span>
        <span>{bars[Math.floor(bars.length / 2)].label}</span>
        <span>{bars.at(-1)!.label}</span>
      </p>
    </div>
  );
}
