import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { redirectIfLoggedIn } from "@/lib/admin";
import { findOrder } from "@/lib/checkout";

export const metadata: Metadata = {
  title: "Criar conta",
};

export const dynamic = "force-dynamic";

export default async function Cadastro({ searchParams }: { searchParams: Promise<{ pedido?: string }> }) {
  await redirectIfLoggedIn();
  const { pedido } = await searchParams;
  const order = await findOrder(pedido);
  if (order?.status === "paid") {
    if (order.userId) redirect("/entrar");
    return <AuthForm mode="cadastro" order={order.id} email={order.email} />;
  }
  // sem pagamento aprovado não há cadastro (em desenvolvimento ele fica aberto)
  if (!import.meta.env.DEV) redirect("/comprar");
  return <AuthForm mode="cadastro" />;
}
