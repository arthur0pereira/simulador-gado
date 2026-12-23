import type { Metadata } from "next";
import { env } from "cloudflare:workers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AffiliateActions } from "@/components/admin/affiliate-actions";
import { AffiliateForm } from "@/components/admin/affiliate-form";
import { ClientActions } from "@/components/admin/client-actions";
import { LinkCard } from "@/components/affiliate/link-card";
import { History, Numbers } from "@/components/affiliate/report";
import { requireAdminPage } from "@/lib/admin";
import { formatRate } from "@/lib/affiliate-rules";
import { affiliateLink, affiliateReport, findAffiliate } from "@/lib/affiliates";
import { dateTime } from "@/lib/date";

export const metadata: Metadata = {
  title: "Afiliado",
};

export const dynamic = "force-dynamic";

export default async function FichaDoAfiliado({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const affiliate = await findAffiliate((await params).id);
  if (!affiliate) notFound();
  const report = await affiliateReport(affiliate.id);

  return (
    <>
      <Link href="/admin/afiliados" className="self-start py-1 font-semibold underline underline-offset-4">
        Voltar para afiliados
      </Link>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold break-words">{affiliate.name}</h1>
        <p className="break-all">{affiliate.email}</p>
        <p className="text-muted text-sm">
          Comissão de {formatRate(affiliate.rateBps)}% · Desde {dateTime(affiliate.createdAt)} · Último acesso:{" "}
          {dateTime(affiliate.lastAccessAt)}
        </p>
        <p className="text-muted text-sm break-all">
          WhatsApp: {affiliate.phone || "não informado"} · Pix: {affiliate.pixKey || "não informada"}
        </p>
        {affiliate.notes && <p className="text-muted text-sm whitespace-pre-line">{affiliate.notes}</p>}
      </div>
      <AffiliateForm
        affiliate={{
          id: affiliate.id,
          name: affiliate.name,
          phone: affiliate.phone,
          pixKey: affiliate.pixKey,
          rate: formatRate(affiliate.rateBps),
          notes: affiliate.notes,
        }}
      />
      <Numbers clicks={report.clicks} totals={report.totals} />
      <AffiliateActions
        id={affiliate.id}
        paused={!!affiliate.pausedAt}
        due={report.totals.due}
        deletable={!report.clicks && !report.sales.length && !report.payouts.length}
      />
      <LinkCard
        link={affiliateLink(env.BETTER_AUTH_URL, affiliate.code)}
        code={affiliate.code}
        paused={!!affiliate.pausedAt}
      />
      <History sales={report.sales} payouts={report.payouts} />
      <section className="bg-surface flex flex-col gap-3 rounded-2xl p-5 shadow-sm">
        <h2 className="text-xl font-bold">Acesso à conta</h2>
        <p className={affiliate.blockedAt ? "font-semibold text-red-700" : "font-semibold text-green-800"}>
          {affiliate.blockedAt ? `Bloqueado em ${dateTime(affiliate.blockedAt)}` : "Acesso liberado"}
        </p>
        <ClientActions id={affiliate.userId} blocked={!!affiliate.blockedAt} />
      </section>
    </>
  );
}
