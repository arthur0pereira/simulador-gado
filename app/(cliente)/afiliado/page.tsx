import type { Metadata } from "next";
import { env } from "cloudflare:workers";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { LinkCard } from "@/components/affiliate/link-card";
import { PixForm } from "@/components/affiliate/pix-form";
import { History, Numbers } from "@/components/affiliate/report";
import { formatRate } from "@/lib/affiliate-rules";
import { affiliateLink, affiliateOfUser, affiliateReport } from "@/lib/affiliates";
import { getAuth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Afiliado",
};

export const dynamic = "force-dynamic";

export default async function Afiliado() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/entrar");
  const affiliate = await affiliateOfUser(session.user.id);
  if (!affiliate) notFound();
  const report = await affiliateReport(affiliate.id);

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Painel de afiliado</h1>
        <p className="text-muted">Sua comissão é de {formatRate(affiliate.rateBps)}% por venda.</p>
      </div>
      <LinkCard
        link={affiliateLink(env.BETTER_AUTH_URL, affiliate.code)}
        code={affiliate.code}
        paused={!!affiliate.pausedAt}
      />
      <Numbers clicks={report.clicks} totals={report.totals} />
      <History sales={report.sales} payouts={report.payouts} />
      <PixForm pixKey={affiliate.pixKey} />
    </>
  );
}
