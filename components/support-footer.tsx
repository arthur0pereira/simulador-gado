/**
 * Número de WhatsApp do suporte, com DDD (ex.: "(62) 99999-9999").
 * PROVISÓRIO: trocar pelo número real antes de publicar. Vazio esconde o rodapé.
 */
const SUPPORT_WHATSAPP: string = "(00) 00000-0000";

/** Contato de suporte no pé das telas do cliente e do afiliado. */
export function SupportFooter() {
  const digits = SUPPORT_WHATSAPP.replace(/\D/g, "");
  if (!digits) return null;

  return (
    <footer className="border-default text-muted flex flex-col items-center gap-1 border-t pt-4 text-center text-sm">
      <p>Precisa de ajuda? Fale com o suporte.</p>
      <a
        href={`https://wa.me/55${digits}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-foreground focus-visible:outline-accent inline-flex min-h-12 items-center font-semibold underline underline-offset-4 focus-visible:outline-2"
      >
        WhatsApp {SUPPORT_WHATSAPP}
      </a>
    </footer>
  );
}
