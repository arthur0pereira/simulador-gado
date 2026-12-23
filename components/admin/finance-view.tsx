import Link from "next/link";
import { CopyButton } from "@/components/admin/copy-button";
import { PaymentRecords, type PaymentRecord } from "@/components/admin/payment-records";
import { PeriodNav } from "@/components/admin/period-nav";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { CARD_FEE_BPS, type summarizeFinance } from "@/lib/finance-rules";
import { brl, num } from "@/lib/format";
import type { PeriodKey } from "@/lib/period";

export type DueAffiliate = { id: string; name: string; pixKey: string; cents: number };

const money = (cents: number) => brl(cents / 100);
const vendas = (count: number) => `${count} ${count === 1 ? "venda" : "vendas"}`;
const day = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });

/** Duas partes de um total, com o valor escrito em cada uma (a cor não é a única pista). */
function Split({ title, parts }: { title: string; parts: { label: string; cents: number; sales: number }[] }) {
  const total = parts[0].cents + parts[1].cents;
  const colors = ["bg-accent", "bg-brand-gold"];
  return (
    <div className="bg-surface flex flex-col gap-3 rounded-2xl p-4 shadow-sm">
      <h3 className="font-bold">{title}</h3>
      <div aria-hidden="true" className="bg-default flex h-3 gap-0.5 overflow-hidden rounded-full">
        {parts.map((part, index) => (
          <span key={part.label} className={colors[index]} style={{ width: total ? `${(part.cents / total) * 100}%` : 0 }} />
        ))}
      </div>
      <ul className="flex flex-col gap-1">
        {parts.map((part, index) => (
          <li key={part.label} className="flex items-center gap-2">
            <span aria-hidden="true" className={`size-3 shrink-0 rounded-full ${colors[index]}`} />
            <span className="min-w-0 flex-1">
              {part.label} <span className="text-muted text-sm">· {vendas(part.sales)}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums">{money(part.cents)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FinanceView({
  period,
  totals,
  dueAffiliates,
  paidOutCents,
  records,
  truncated,
}: {
  period: PeriodKey;
  totals: ReturnType<typeof summarizeFinance>;
  dueAffiliates: DueAffiliate[];
  paidOutCents: number;
  records: PaymentRecord[];
  truncated: boolean;
}) {
  const { received, fees, commissions, net, owed, nextRelease, pending, refunded } = totals;
  const ticket = received.sales ? Math.round(received.cents / received.sales) : 0;

  return (
    <>
      <h1 className="text-2xl font-bold">Financeiro</h1>
      <PeriodNav path="/admin/pagamentos" period={period} />

      <section aria-label="Recebimentos" className="bg-surface flex flex-col gap-4 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col">
          <h2 className="text-muted text-sm">Caiu no período</h2>
          <p className="text-accent text-4xl font-extrabold tabular-nums sm:text-5xl">{money(received.cents)}</p>
          <p className="text-muted text-sm">
            {vendas(received.sales)}
            {!!received.sales && ` · média de ${money(ticket)}`}
          </p>
        </div>
        {!!totals.bars.length && (
          <RevenueChart key={period} bars={totals.bars} unit={period === "tudo" ? "mês" : "dia"} />
        )}
      </section>

      <section className="bg-surface flex flex-col gap-3 rounded-2xl p-5 shadow-sm">
        <h2 className="text-xl font-bold">Quanto sobra</h2>
        <dl className="flex flex-col gap-2 tabular-nums">
          {[
            { label: "Recebido", value: money(received.cents) },
            { label: `Taxa do cartão (${num(CARD_FEE_BPS / 100)}%)`, value: `− ${money(fees)}` },
            { label: "Comissões de afiliados", value: `− ${money(commissions)}` },
          ].map((row) => (
            <div key={row.label} className="flex justify-between gap-3">
              <dt className="text-muted">{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
          <div className="border-border flex justify-between gap-3 border-t pt-2 text-xl font-bold">
            <dt>Sobra estimada</dt>
            <dd className={net < 0 ? "text-red-700" : "text-green-800"}>{money(net)}</dd>
          </div>
        </dl>
        <p className="text-muted text-sm">
          Antes de impostos. A taxa considera cartão à vista; parcelado custa mais. Confira no app da InfinitePay.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Repasses a afiliados</h2>
        <dl className="grid gap-3 sm:grid-cols-3">
          {[
            { label: "A pagar agora", value: owed.due, note: "já passou o prazo de reembolso" },
            {
              label: "A liberar",
              value: owed.releasing,
              note: nextRelease ? `próxima liberação em ${day.format(nextRelease)}` : "nada em espera",
            },
            { label: "Já repassado", value: paidOutCents, note: "desde o começo" },
          ].map((card) => (
            <div key={card.label} className="bg-surface flex flex-col gap-1 rounded-2xl p-4 shadow-sm">
              <dt className="text-muted text-sm">{card.label}</dt>
              <dd className="flex flex-col">
                <span className="text-2xl font-extrabold tabular-nums">{money(card.value)}</span>
                <span className="text-muted text-sm">{card.note}</span>
              </dd>
            </div>
          ))}
        </dl>
        {!dueAffiliates.length && (
          <p className="bg-surface text-muted rounded-2xl p-4 shadow-sm">Nenhum afiliado para pagar agora.</p>
        )}
        <ul className="flex flex-col gap-3">
          {dueAffiliates.map((item) => (
            <li key={item.id} className="bg-surface flex flex-col gap-3 rounded-2xl p-4 shadow-sm">
              <p className="flex justify-between gap-3 font-bold">
                <span className="min-w-0 break-words">{item.name}</span>
                <span className="shrink-0 tabular-nums">{money(item.cents)}</span>
              </p>
              <p className="text-muted text-sm break-all">{item.pixKey ? `Pix: ${item.pixKey}` : "Sem chave Pix cadastrada"}</p>
              <div className="flex flex-wrap items-center gap-3">
                {item.pixKey && <CopyButton text={item.pixKey} label="Copiar chave Pix" />}
                <Link
                  href={`/admin/afiliados/${item.id}`}
                  className="bg-accent text-accent-foreground lift flex min-h-12 items-center rounded-full px-5 font-bold"
                >
                  Registrar repasse
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">De onde veio</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Split title="Forma de pagamento" parts={[{ label: "Pix", ...totals.pix }, { label: "Cartão", ...totals.card }]} />
          <Split
            title="Origem da venda"
            parts={[{ label: "Direta", ...totals.direct }, { label: "Por afiliado", ...totals.affiliates }]}
          />
        </div>
        <dl className="grid grid-cols-2 gap-3">
          {[
            { label: "Aguardando pagamento", total: pending },
            { label: "Reembolsado", total: refunded },
          ].map((card) => (
            <div key={card.label} className="bg-surface flex flex-col gap-1 rounded-2xl p-4 shadow-sm">
              <dt className="text-muted text-sm">{card.label}</dt>
              <dd className="flex flex-col">
                <span className="text-2xl font-extrabold tabular-nums">{money(card.total.cents)}</span>
                <span className="text-muted text-sm">{vendas(card.total.sales)}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Registros</h2>
        {records.length ? (
          <PaymentRecords records={records} />
        ) : (
          <p className="bg-surface text-muted rounded-2xl p-4 shadow-sm">
            Nenhum pagamento nesse período. Os registros aparecem aqui quando o checkout estiver ligado.
          </p>
        )}
        {truncated && <p className="text-muted text-sm">Mostrando os {records.length} mais recentes.</p>}
      </section>
    </>
  );
}
