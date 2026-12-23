import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Criar conta",
};

export default function Cadastro() {
  return <AuthForm mode="cadastro" />;
}
