import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { redirectIfLoggedIn } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Entrar",
};

export const dynamic = "force-dynamic";

export default async function Entrar() {
  await redirectIfLoggedIn();
  return <AuthForm mode="entrar" />;
}
