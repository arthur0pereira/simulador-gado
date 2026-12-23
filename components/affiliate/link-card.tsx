import { renderSVG } from "uqr";
import { CopyButton } from "./copy-button";

/** Link de divulgação com o QR code, igual para o administrador e para o afiliado. */
export function LinkCard({ link, code, paused }: { link: string; code: string; paused: boolean }) {
  // gerado no servidor, a partir do endereço do site e do código
  const svg = renderSVG(link, { border: 2 });
  return (
    <section className="bg-surface flex flex-col gap-3 rounded-2xl p-5 shadow-sm">
      <h2 className="text-xl font-bold">Link de divulgação</h2>
      {paused && <p className="font-semibold text-red-700">Link pausado: não conta cliques nem vendas novas.</p>}
      <p className="text-lg font-bold break-all select-all">{link}</p>
      <CopyButton text={link} />
      <div
        role="img"
        aria-label="QR code do link"
        className="border-border w-44 self-center rounded-2xl border p-2 [&>svg]:h-auto [&>svg]:w-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <a
        href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
        download={`qrcode-${code}.svg`}
        className="self-center py-2 font-semibold underline underline-offset-4"
      >
        Baixar QR code
      </a>
    </section>
  );
}
