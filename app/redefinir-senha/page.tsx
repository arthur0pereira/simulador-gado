// Só abre pelo link do e-mail: sem um código válido, volta para o pedido de um novo.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ResetPasswordForm } from "@/components/reset-password-form";
import { getAuth } from "@/lib/auth";
import { resetIdentifier } from "@/lib/password-reset";

export const metadata: Metadata = {
  title: "Nova senha",
  // o código está no endereço: não pode ir para outros sites
  referrer: "no-referrer",
};

export const dynamic = "force-dynamic";

export default async function RedefinirSenha({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const { internalAdapter } = await getAuth().$context;
  const found = typeof token === "string" && token ? await internalAdapter.findVerificationValue(resetIdentifier(token)) : null;
  if (!token || !found || found.expiresAt < new Date()) redirect("/esqueci-senha?link=invalido");
  return <ResetPasswordForm token={token} />;
}
