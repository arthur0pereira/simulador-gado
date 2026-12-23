import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Simulator } from "@/components/simulator/simulator";
import { isAdminEmail } from "@/lib/admin-account";
import { getAuth } from "@/lib/auth";
import { findSimulation } from "@/lib/simulations";

export const metadata: Metadata = {
  title: "Simulador",
};

export const dynamic = "force-dynamic";

export default async function Simulador({ searchParams }: { searchParams: Promise<{ abrir?: string }> }) {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/entrar");
  if (isAdminEmail(session.user.email)) redirect("/admin");

  const { abrir } = await searchParams;
  const row = typeof abrir === "string" ? await findSimulation(session.user.id, abrir) : undefined;
  const opened = row && { id: row.id, name: row.name, inputs: row.inputs };

  return (
    <>
      <Simulator key={opened?.id} userId={session.user.id} opened={opened} />
    </>
  );
}
