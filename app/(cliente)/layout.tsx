import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { SupportFooter } from "@/components/support-footer";
import { affiliateOfUser } from "@/lib/affiliates";
import { getAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Telas do cliente. Cada página confere o acesso de novo: o layout não roda a cada troca de menu. */
export default async function ClienteLayout({ children }: { children: React.ReactNode }) {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/entrar");
  const pages = [
    { href: "/simulador", label: "Simulador" },
    { href: "/simulacoes", label: "Minhas simulações" },
    ...((await affiliateOfUser(session.user.id)) ? [{ href: "/afiliado", label: "Afiliado" }] : []),
  ];

  return (
    <AppShell label="Menu principal" home="/simulador" pages={pages} greeting={`Olá, ${session.user.name}`}>
      {children}
      <SupportFooter />
    </AppShell>
  );
}
