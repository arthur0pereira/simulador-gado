// Regras de afiliados que não dependem do servidor, para poderem ser testadas.
import { parseNewClient } from "./admin-rules.ts";

export const DEFAULT_RATE_BPS = 2000; // 20%
export const REF_COOKIE_DAYS = 30;
/** A comissão só pode ser paga depois do prazo de reembolso. */
export const HOLD_DAYS = 7;

// sem 0/o, 1/l: o código pode ser ditado
const ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";
const CODE = /^[a-km-np-z2-9]{6}$/;

export function affiliateCode(length = 6) {
  // o alfabeto tem 32 letras, divisor de 256: todas saem com a mesma chance
  return Array.from(crypto.getRandomValues(new Uint8Array(length)), (byte) => ALPHABET[byte % ALPHABET.length]).join("");
}

export const isAffiliateCode = (value: unknown): value is string => typeof value === "string" && CODE.test(value);

/** "20" ou "12,5" (por cento) em centésimos de por cento; null fora de 0 a 100. */
export function parseRate(value: unknown) {
  if (typeof value !== "string") return null;
  const match = value.replace(/%|\s/g, "").match(/^(\d{1,3})(?:,(\d{1,2}))?$/);
  if (!match) return null;
  const bps = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return bps <= 10_000 ? bps : null;
}

export const formatRate = (bps: number) => (bps / 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 });

export const commissionFor = (amountCents: number, rateBps: number) => Math.round((amountCents * rateBps) / 10_000);

const text = (value: unknown, max: number) => (typeof value === "string" ? value.replaceAll("\0", "").trim().slice(0, max) : "");

export const parsePixKey = (value: unknown) => text(value, 140);

/** Campos do cadastro. O e-mail só é usado na criação: é o login da pessoa. */
export function parseAffiliate(body: unknown) {
  const data = (body ?? {}) as Record<string, unknown>;
  const rateBps = parseRate(data.rate);
  const name = text(data.name, 80);
  if (!name || rateBps === null) return null;
  return { name, rateBps, phone: text(data.phone, 30), pixKey: parsePixKey(data.pixKey), notes: text(data.notes, 1000) };
}

export function parseNewAffiliate(body: unknown) {
  const fields = parseAffiliate(body);
  const account = parseNewClient(body);
  return fields && account ? { ...fields, email: account.email } : null;
}

export type Sale = {
  status: "pending" | "paid" | "refunded";
  commissionCents: number;
  paidAt: Date | null;
  payoutId: string | null;
};

export type SaleState = "releasing" | "due" | "paid" | "refunded";

/** Situação da comissão de uma venda; null enquanto o comprador não pagou. */
export function saleState(sale: Sale, now = new Date()): SaleState | null {
  if (sale.status === "refunded") return "refunded";
  if (sale.status !== "paid" || !sale.paidAt) return null;
  if (sale.payoutId) return "paid";
  return sale.paidAt.getTime() > releaseLimit(now).getTime() ? "releasing" : "due";
}

/** Vendas pagas até este momento já podem entrar no repasse. */
export const releaseLimit = (now = new Date()) => new Date(now.getTime() - HOLD_DAYS * 86_400_000);

/** Quantas vendas valeram e quanto de comissão está em cada etapa. */
export function summarize(sales: Sale[], now = new Date()) {
  const totals = { sales: 0, releasing: 0, due: 0, paid: 0 };
  for (const sale of sales) {
    const state = saleState(sale, now);
    if (!state || state === "refunded") continue;
    totals.sales++;
    totals[state] += sale.commissionCents;
  }
  return totals;
}

/** A quem atribuir uma venda: afiliado pausado não ganha, nem quem compra pelo próprio link. */
export function attribute(
  affiliate: { id: string; email: string; rateBps: number; pausedAt: Date | null } | undefined,
  buyerEmail: string,
  amountCents: number,
) {
  if (!affiliate || affiliate.pausedAt) return null;
  if (affiliate.email.toLowerCase() === buyerEmail.trim().toLowerCase()) return null;
  return { affiliateId: affiliate.id, commissionCents: commissionFor(amountCents, affiliate.rateBps) };
}

const BOTS = /bot\b|bot\/|crawl|spider|slurp|preview|facebookexternalhit|whatsapp\/|headless|curl|wget|python-/i;

export const isBot = (userAgent: string) => !userAgent || BOTS.test(userAgent);
