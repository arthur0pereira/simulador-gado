// Regras de pagamento que não dependem do servidor, para poderem ser testadas.
export const DEFAULT_PRICE_CENTS = 4790;

// a InfinitePay cobra a partir de R$ 1,00
const MIN_CENTS = 100;
const MAX_CENTS = 1_000_000;

/** "47,90" ou "1.234,50" em centavos; null se não for um preço aceito. */
export function parsePrice(value: unknown) {
  if (typeof value !== "string") return null;
  const match = value.replace(/R\$|\s/g, "").match(/^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/);
  if (!match) return null;
  const cents = Number(match[1].replaceAll(".", "")) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return cents >= MIN_CENTS && cents <= MAX_CENTS ? cents : null;
}

export function parseSettings(body: unknown) {
  const { price, handle } = (body ?? {}) as { price?: unknown; handle?: unknown };
  const priceCents = parsePrice(price);
  if (priceCents === null || typeof handle !== "string") return null;
  // a InfiniteTag é informada sem o $
  const infinitepayHandle = handle.trim().replace(/^\$/, "");
  if (!/^[\w.-]{0,60}$/.test(infinitepayHandle)) return null;
  return { priceCents, infinitepayHandle };
}
