import { AppShell } from "@/components/app-shell";
import { requireAdminPage } from "@/lib/admin";
import { unseenErrors } from "@/lib/errors";

export const dynamic = "force-dynamic";

/** O administrador não usa o simulador, só o painel. "wide" alarga a coluna da página (globals.css). */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  const unseen = await unseenErrors();
  const pages = [
    { href: "/admin", label: "Visão geral" },
    { href: "/admin/clientes", label: "Clientes" },
    { href: "/admin/afiliados", label: "Afiliados" },
    { href: "/admin/pagamentos", label: "Financeiro" },
    { href: "/admin/erros", label: "Erros", badge: unseen },
  ];

  return (
    <AppShell label="Painel do administrador" home="/admin" pages={pages} wide>
      {children}
    </AppShell>
  );
}
