import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { redirectIfLoggedIn } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Criar conta",
};

export const dynamic = "force-dynamic";

export default async function Cadastro() {
  await redirectIfLoggedIn();
  return <AuthForm mode="cadastro" />;
}
