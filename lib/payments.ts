// Pagamentos e configurações de venda. Quem chama já conferiu que é o administrador.
import { env } from "cloudflare:workers";
import { and, desc, eq, sql } from "drizzle-orm";
import { affiliate, payment, payout, setting, user } from "@/db/schema";
import { setBlocked } from "./clients";
import { getDb } from "./db";
import { DEFAULT_PRICE_CENTS } from "./payment-rules";

export const PAYMENT_LIMIT = 100;

const ID = "sales";

export async function getSettings() {
  const [row] = await getDb().select().from(setting).where(eq(setting.id, ID));
  return {
    priceCents: row?.priceCents ?? DEFAULT_PRICE_CENTS,
    // antes da primeira gravação vale a da env
    infinitepayHandle: row?.infinitepayHandle ?? env.INFINITEPAY_HANDLE ?? "",
  };
}

export async function saveSettings(values: { priceCents: number; infinitepayHandle: string }) {
  await getDb()
    .insert(setting)
    .values({ id: ID, ...values })
    .onConflictDoUpdate({ target: setting.id, set: { ...values, updatedAt: new Date() } });
}

/** Tudo que o menu Financeiro precisa. As contas são feitas em lib/finance-rules.ts. */
export async function financeData() {
  const db = getDb();
  const [sales, affiliates, [payouts]] = await Promise.all([
    db.select().from(payment).orderBy(desc(payment.createdAt)),
    db
      .select({ id: affiliate.id, name: user.name, pixKey: affiliate.pixKey })
      .from(affiliate)
      .innerJoin(user, eq(user.id, affiliate.userId)),
    db.select({ cents: sql<number>`coalesce(sum(${payout.amountCents}), 0)`.mapWith(Number) }).from(payout),
  ]);
  return { sales, affiliates, paidOutCents: payouts.cents };
}

/** Só diz se cada chave está preenchida: o valor nunca sai do servidor. */
export function keyStatus() {
  return [
    { name: "INFINITEPAY_API_URL", label: "Endereço da API da InfinitePay (opcional)", value: env.INFINITEPAY_API_URL },
    { name: "INFINITEPAY_API_KEY", label: "Chave da API da InfinitePay (opcional)", value: env.INFINITEPAY_API_KEY },
    { name: "WEBHOOK_SECRET", label: "Segredo do aviso de pagamento", value: env.WEBHOOK_SECRET },
    { name: "RESEND_API_KEY", label: "Chave do envio de e-mails (Resend)", value: env.RESEND_API_KEY },
    { name: "EMAIL_FROM", label: "Remetente dos e-mails", value: env.EMAIL_FROM },
  ].map(({ value, ...key }) => ({ ...key, filled: !!value?.trim() }));
}

/**
 * O dinheiro é devolvido no app da InfinitePay; aqui a venda deixa de contar (e a comissão junto)
 * e o comprador perde o acesso na hora. Devolve false se a venda não estava paga.
 */
export async function refundPayment(id: string) {
  const [refunded] = await getDb()
    .update(payment)
    .set({ status: "refunded" })
    .where(and(eq(payment.id, id), eq(payment.status, "paid")))
    .returning({ userId: payment.userId });
  if (!refunded) return false;
  if (refunded.userId) await setBlocked(refunded.userId, true);
  return true;
}
