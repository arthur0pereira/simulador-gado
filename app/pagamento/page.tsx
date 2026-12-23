// Para onde a InfinitePay devolve o comprador. Confere o pagamento e leva ao cadastro.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { SupportFooter } from "@/components/support-footer";
import { confirmPayment, findOrder } from "@/lib/checkout";
import { parseReceipt } from "@/lib/checkout-rules";
import { recordError } from "@/lib/errors";

export const metadata: Metadata = {
  title: "Pagamento",
};

export const dynamic = "force-dynamic";

export default async function Pagamento({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const receipt = parseReceipt(params);
  let paid = false;
  if (receipt) {
    try {
      paid = await confirmPayment(receipt);
    } catch (error) {
      await recordError("server", { message: `Volta do pagamento: ${(error as Error).message}`, path: "/pagamento" });
    }
  }
  // o redirect fica fora do try: ele funciona lançando uma exceção
  if (paid && receipt) redirect((await findOrder(receipt.orderId))?.userId ? "/entrar" : `/cadastro?pedido=${receipt.orderId}`);

  const retry = receipt ? `/pagamento?${new URLSearchParams(params as Record<string, string>)}` : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-center pt-2">
        <BrandLogo variant="horizontal" href="/" className="h-10 w-auto" />
      </div>
      <section className="bg-surface flex flex-col gap-4 rounded-3xl p-6 shadow-sm ring-1 ring-black/5">
        <h1 className="text-2xl font-extrabold">Ainda não confirmamos o pagamento</h1>
        <p className="text-muted">
          Se você pagou, espere um instante e confira de novo. Não pague outra vez: quando a confirmação chegar, o acesso
          é liberado e o link de cadastro vai para o seu e-mail.
        </p>
        {retry && (
          <a href={retry} className="lift bg-accent text-accent-foreground flex h-13 items-center justify-center rounded-full text-base font-bold">
            Conferir de novo
          </a>
        )}
      </section>
      <SupportFooter />
    </div>
  );
}
