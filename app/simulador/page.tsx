import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";
import { Simulator } from "@/components/simulator/simulator";
import { getAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Simulador() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/entrar");

  return (
    <>
      <header className="flex items-center justify-between gap-3">
        <p className="truncate font-semibold">Olá, {session.user.name}</p>
        <SignOutButton />
      </header>
      <Simulator userId={session.user.id} />
    </>
  );
}
