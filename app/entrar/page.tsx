import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { redirectIfLoggedIn } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Entrar",
};

export const dynamic = "force-dynamic";

export default async function Entrar({ searchParams }: { searchParams: Promise<{ senha?: string }> }) {
  await redirectIfLoggedIn();
  const { senha } = await searchParams;
  return <AuthForm mode="entrar" notice={senha === "nova" ? "Senha alterada. Entre com a nova senha." : undefined} />;
}
