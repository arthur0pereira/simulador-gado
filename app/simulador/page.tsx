import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { SignOutButton } from "@/components/sign-out-button";
import { Simulator } from "@/components/simulator/simulator";
import { getAuth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Simulador",
};

export const dynamic = "force-dynamic";

export default async function Simulador() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/entrar");

  return (
    <>
      <header className="border-border flex items-center justify-between gap-3 border-b pb-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <BrandLogo variant="horizontal" href="/simulador" className="h-7 w-auto self-start" />
          <p className="text-muted truncate text-sm font-medium">Olá, {session.user.name}</p>
        </div>
        <SignOutButton />
      </header>
      <Simulator userId={session.user.id} />
    </>
  );
}
