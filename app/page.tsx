import Link from "next/link";

export default function Home() {
  return (
    <>
      <h1 className="text-3xl font-bold">Simulador de Recria e Engorda</h1>
      <p>Descubra se o seu lote dá lucro antes de comprar o gado.</p>
      <Link href="/entrar" className="lift bg-accent text-accent-foreground flex h-12 items-center justify-center rounded-full font-semibold">
        Entrar
      </Link>
      <Link href="/cadastro" className="lift border-border flex h-12 items-center justify-center rounded-full border font-semibold">
        Criar conta
      </Link>
    </>
  );
}
