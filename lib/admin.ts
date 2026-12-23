// Quem é o administrador: a conta com o e-mail de ADMIN_EMAIL.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isAdminEmail } from "./admin-account";
import { getAuth } from "./auth";

/** Para páginas. Quem não é administrador volta para onde estava. */
export async function requireAdminPage() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/entrar");
  if (!isAdminEmail(session.user.email)) redirect("/voltar");
  return session.user;
}

/** Para as telas de entrar e cadastro: quem já está logado vai direto para dentro. */
export async function redirectIfLoggedIn() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (session) redirect(isAdminEmail(session.user.email) ? "/admin" : "/simulador");
}

/** Para a API. */
export async function isAdminRequest(request: Request) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  return !!session && isAdminEmail(session.user.email);
}
