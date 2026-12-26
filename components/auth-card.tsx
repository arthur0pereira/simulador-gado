import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";

/** Moldura das telas de senha: marca, cartão com título e a volta para o login. */
export function AuthCard({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 pt-2 text-center">
        <BrandLogo variant="horizontal" href="/" className="h-10 w-auto" />
        <p className="text-muted text-sm">Simulador de recria e engorda</p>
      </div>

      <section className="bg-surface flex flex-col gap-5 rounded-3xl p-6 shadow-sm ring-1 ring-black/5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold">{title}</h1>
          <p className="text-muted text-sm">{text}</p>
        </div>
        {children}
      </section>

      <Link href="/entrar" className="text-muted hover:text-foreground py-2 text-center text-sm underline underline-offset-4">
        Voltar para o login
      </Link>
    </div>
  );
}
