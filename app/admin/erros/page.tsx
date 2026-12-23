import type { Metadata } from "next";
import Link from "next/link";
import { MarkErrorsSeen } from "@/components/admin/mark-errors-seen";
import { ResolveError } from "@/components/admin/resolve-error";
import { requireAdminPage } from "@/lib/admin";
import { dateTime } from "@/lib/date";
import { listErrors } from "@/lib/errors";

export const metadata: Metadata = {
  title: "Erros",
};

export const dynamic = "force-dynamic";

export default async function Erros({ searchParams }: { searchParams: Promise<{ todos?: string }> }) {
  await requireAdminPage();
  const all = (await searchParams).todos === "1";
  const errors = await listErrors(!all);
  // a lista vem do mais recente para o mais antigo; o milissegundo a mais cobre os microssegundos do banco
  const until = errors.length ? new Date(errors[0].last!.getTime() + 1).toISOString() : null;

  return (
    <>
      {until && <MarkErrorsSeen until={until} />}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Logs de erros</h1>
        <p className="text-muted text-sm">Erros iguais aparecem juntos. Registros com mais de 30 dias são apagados.</p>
      </div>
      <Link
        href={all ? "/admin/erros" : "/admin/erros?todos=1"}
        className="text-accent flex min-h-12 items-center self-start font-semibold"
      >
        {all ? "Ver só os novos" : "Ver todos os erros"}
      </Link>
      {!errors.length && <p className="text-muted">{all ? "Nenhum erro registrado." : "Nenhum erro novo."}</p>}
      {errors.map((error) => (
        <article
          key={`${error.source}|${error.path}|${error.message}`}
          className="bg-surface flex flex-col gap-2 rounded-2xl p-4 shadow-sm"
        >
          <p className="text-muted text-sm">
            {error.source === "server" ? "Servidor" : "Navegador"} · {error.total}{" "}
            {error.total === 1 ? "vez" : "vezes"} · última em {dateTime(error.last)}
            {error.unseen > 0 && (
              <span className="ml-2 font-semibold text-red-700">
                {error.unseen} {error.unseen === 1 ? "novo" : "novos"}
              </span>
            )}
          </p>
          <h2 className="font-bold break-words">{error.message}</h2>
          <p className="text-sm break-all">
            Tela: {error.path || "desconhecida"}
            {error.email && ` · Cliente: ${error.email}`}
            {error.users > 1 && ` e mais ${error.users - 1}`}
          </p>
          <details className="text-sm">
            <summary className="text-accent flex min-h-12 cursor-pointer items-center font-semibold">Detalhes técnicos</summary>
            <p className="text-muted break-words">{error.userAgent}</p>
            <pre className="mt-2 overflow-x-auto text-xs whitespace-pre-wrap">{error.stack || "Sem rastro."}</pre>
          </details>
          <ResolveError source={error.source} message={error.message} path={error.path} />
        </article>
      ))}
    </>
  );
}
