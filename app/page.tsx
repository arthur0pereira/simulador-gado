import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <BrandLogo variant="horizontal" className="h-9 w-auto" />
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" aria-hidden="true" />
          Recria e Engorda
        </span>
      </header>

      <section className="bg-surface flex flex-col gap-5 rounded-3xl p-6 shadow-sm ring-1 ring-black/5">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl leading-tight font-extrabold">
            Descubra se o seu lote dá lucro antes de comprar o gado.
          </h1>
          <p className="text-muted text-base leading-relaxed">
            Simule compra, pasto, suplemento, Funrural e rendimento de carcaça em 3 passos — e veja na hora se o lote vence o CDI.
          </p>
        </div>

        <ul className="border-border grid grid-cols-1 gap-2.5 border-y py-4 text-sm">
          <li className="flex items-center gap-2.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            <span>Resultado direto por cabeça, por lote e por mês</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-brand-gold" aria-hidden="true" />
            <span>Controles para testar preço da arroba e ganho por dia</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            <span>Feito para o celular, com leitura limpa até sob sol forte</span>
          </li>
        </ul>

        <div className="flex flex-col gap-3">
          <Link
            href="/comprar"
            className="lift bg-accent text-accent-foreground flex h-13 items-center justify-center rounded-full text-base font-bold"
          >
            Comprar acesso
          </Link>
          <Link
            href="/entrar"
            className="lift border-border bg-surface text-foreground flex h-12 items-center justify-center rounded-full border text-base font-semibold"
          >
            Entrar no simulador
          </Link>
        </div>
      </section>

      <p className="text-muted text-center text-xs">
        Lote Certo · Simulador financeiro para pecuária de corte
      </p>
    </div>
  );
}
