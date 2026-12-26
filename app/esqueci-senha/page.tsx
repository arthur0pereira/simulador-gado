import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/forgot-password-form";
import { redirectIfLoggedIn } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Redefinir senha",
};

export const dynamic = "force-dynamic";

export default async function EsqueciSenha({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  await redirectIfLoggedIn();
  const { link } = await searchParams;
  return <ForgotPasswordForm expired={link === "invalido"} />;
}
