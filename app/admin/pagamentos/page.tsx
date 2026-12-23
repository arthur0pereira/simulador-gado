import type { Metadata } from "next";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { FinanceView } from "@/components/admin/finance-view";
import { PaymentSettings } from "@/components/admin/payment-settings";
import { requireAdminPage } from "@/lib/admin";
import { financeStart, summarizeFinance } from "@/lib/finance-rules";
import { financeData, getSettings, keyStatus } from "@/lib/payments";
import { parsePeriod } from "@/lib/period";

export const metadata: Metadata = {
  title: "Financeiro",
};

export const dynamic = "force-dynamic";

const RECORD_LIMIT = 100;

export default async function Financeiro({ searchParams }: { searchParams: Promise<{ periodo?: string }> }) {
  await requireAdminPage();
  const period = parsePeriod((await searchParams).periodo);
  const [{ sales, affiliates, paidOutCents }, settings] = await Promise.all([financeData(), getSettings()]);
  const totals = summarizeFinance(sales, period);

  const names = new Map(affiliates.map((item) => [item.id, item.name]));
  const since = financeStart(period);
  const inPeriod = sales
    .map(({ id, email, amountCents, method, status, paidAt, createdAt, affiliateId }) => ({
      id,
      email,
      amountCents,
      method,
      status,
      date: paidAt ?? createdAt,
      affiliate: (affiliateId && names.get(affiliateId)) || null,
    }))
    .filter((item) => !since || item.date >= since)
    .sort((a, b) => b.date.getTime() - a.date.getTime());

  const dueAffiliates = affiliates
    .map((item) => ({ ...item, cents: totals.dueBy.get(item.id) ?? 0 }))
    .filter((item) => item.cents > 0)
    .sort((a, b) => b.cents - a.cents);

  return (
    <>
      <AutoRefresh seconds={30} />
      <FinanceView
        period={period}
        totals={totals}
        dueAffiliates={dueAffiliates}
        paidOutCents={paidOutCents}
        records={inPeriod.slice(0, RECORD_LIMIT)}
        truncated={inPeriod.length > RECORD_LIMIT}
      />

      <section className="bg-surface flex flex-col gap-4 rounded-2xl p-5 shadow-sm">
        <h2 className="text-xl font-bold">Venda e conta</h2>
        <p className="text-muted text-sm">O valor vale para as próximas cobranças, quando o checkout estiver ligado.</p>
        <PaymentSettings
          price={(settings.priceCents / 100).toFixed(2).replace(".", ",")}
          handle={settings.infinitepayHandle}
        />
      </section>

      <section className="bg-surface flex flex-col gap-3 rounded-2xl p-5 shadow-sm">
        <h2 className="text-xl font-bold">Chaves de API</h2>
        <p className="text-muted text-sm">
          Ficam no arquivo .env (na versão publicada, nos segredos da Cloudflare) e são alteradas lá. Aqui os valores não
          aparecem.
        </p>
        <ul className="divide-border flex flex-col divide-y">
          {keyStatus().map((key) => (
            <li key={key.name} className="flex items-center justify-between gap-3 py-3">
              <span className="flex min-w-0 flex-col">
                <span>{key.label}</span>
                <span className="text-muted text-xs break-all">{key.name}</span>
              </span>
              <span className={`shrink-0 text-sm font-semibold ${key.filled ? "text-green-800" : "text-red-700"}`}>
                {key.filled ? "Preenchida" : "Vazia"}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
