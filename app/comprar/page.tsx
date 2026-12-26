import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { BuyForm } from "@/components/buy-form";
import { redirectIfLoggedIn } from "@/lib/admin";
import { brl } from "@/lib/format";
import { getSettings } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Comprar acesso",
};

export const dynamic = "force-dynamic";

export default async function Comprar() {
  await redirectIfLoggedIn();
  const { priceCents } = await getSettings();
  const price = brl(priceCents / 100);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 pt-2 text-center">
        <BrandLogo variant="horizontal" href="/" className="h-10 w-auto" />
        <p className="text-muted text-sm">Simulador de recria e engorda</p>
      </div>

      <section className="bg-surface flex flex-col gap-5 rounded-3xl p-6 shadow-sm ring-1 ring-black/5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold">Comprar acesso</h1>
          <p className="text-accent text-4xl font-extrabold tabular-nums">{price}</p>
          <p className="text-muted text-sm">Pagamento único, acesso vitalício. No Pix você paga {price}; no cartão, em até 12x, com o acréscimo das taxas.</p>
        </div>
        <BuyForm price={price} />
        <p className="text-muted text-sm">
          O pagamento é feito na InfinitePay. Depois de pagar, toque em “Continuar” para voltar e criar sua senha.
        </p>
      </section>

      <Link href="/entrar" className="text-muted hover:text-foreground py-2 text-center text-sm underline underline-offset-4">
        Já tenho conta — entrar
      </Link>
    </div>
  );
}
