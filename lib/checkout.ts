// Compra do acesso: cria a cobrança na InfinitePay e confirma o pagamento.
import { env, waitUntil } from "cloudflare:workers";
import { and, eq, gt, sql } from "drizzle-orm";
import { payment, user } from "@/db/schema";
import { isAdminEmail } from "./admin-account";
import { attributeSale } from "./affiliates";
import { checkedPayment, isOrderId, linkRequest, linkUrl, PENDING_PER_HOUR, type Receipt } from "./checkout-rules";
import { getDb } from "./db";
import { sendAccessEmail } from "./email";
import { getSettings } from "./payments";

const siteUrl = () => env.BETTER_AUTH_URL.replace(/\/+$/, "");
export const signupLink = (orderId: string) => `${siteUrl()}/cadastro?pedido=${orderId}`;

async function infinitepay(path: "links" | "payment_check", body: unknown) {
  const base = (env.INFINITEPAY_API_URL || "https://api.checkout.infinitepay.io").replace(/\/+$/, "");
  const response = await fetch(`${base}/${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      // a chave é opcional para criar e conferir cobranças simples
      ...(env.INFINITEPAY_API_KEY && { "x-api-key": env.INFINITEPAY_API_KEY }),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`InfinitePay ${path} respondeu ${response.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text) as unknown;
}

export async function findOrder(id: unknown) {
  if (!isOrderId(id)) return undefined;
  const [order] = await getDb().select().from(payment).where(eq(payment.id, id));
  return order;
}

/** Grava o pedido (com o afiliado, se houver) e devolve o endereço da página de pagamento. */
export async function startCheckout(email: string, ref: string | undefined) {
  // o administrador nunca se cadastra, então não pode comprar
  if (isAdminEmail(email)) return { error: "has_account" as const };
  const db = getDb();
  if (await db.$count(user, eq(sql`lower(${user.email})`, email))) return { error: "has_account" as const };

  const [paid] = await db
    .select({ id: payment.id })
    .from(payment)
    .where(and(eq(payment.email, email), eq(payment.status, "paid"), sql`${payment.userId} is null`));
  // já pagou e não criou a conta: manda o link de novo em vez de cobrar outra vez
  if (paid) {
    waitUntil(sendAccessEmail(email, signupLink(paid.id)));
    return { error: "already_paid" as const };
  }

  const lastHour = new Date(Date.now() - 3_600_000);
  const open = await db.$count(
    payment,
    and(eq(payment.email, email), eq(payment.status, "pending"), gt(payment.createdAt, lastHour)),
  );
  if (open >= PENDING_PER_HOUR) return { error: "too_many" as const };

  const { priceCents, infinitepayHandle } = await getSettings();
  if (!infinitepayHandle) throw new Error("InfiniteTag não configurada");

  const orderId = crypto.randomUUID();
  const sale = await attributeSale(ref, email, priceCents);
  await db.insert(payment).values({ id: orderId, email, amountCents: priceCents, ...sale });

  const response = await infinitepay(
    "links",
    linkRequest({
      handle: infinitepayHandle,
      orderId,
      email,
      amountCents: priceCents,
      siteUrl: siteUrl(),
      webhookSecret: env.WEBHOOK_SECRET ?? "",
      hasApiKey: !!env.INFINITEPAY_API_KEY,
    }),
  );
  const url = linkUrl(response);
  if (!url) throw new Error(`InfinitePay não devolveu o link. Campos: ${Object.keys(response ?? {}).join(", ")}`);
  return { url };
}

/**
 * Confere na InfinitePay e libera o cadastro. Nada do que chega de fora é aceito sem essa conferência.
 * Repetir não muda nada. Devolve false enquanto o pagamento não está confirmado.
 */
export async function confirmPayment({ orderId, transaction, slug }: Receipt) {
  const order = await findOrder(orderId);
  if (!order) return false;
  if (order.status !== "pending") return order.status === "paid";

  const { infinitepayHandle } = await getSettings();
  const response = await infinitepay("payment_check", {
    handle: infinitepayHandle,
    order_nsu: orderId,
    transaction_nsu: transaction,
    slug,
  });
  const checked = checkedPayment(response, order.amountCents);
  if (!checked) return false;

  const db = getDb();
  const [account] = await db.select({ id: user.id }).from(user).where(eq(sql`lower(${user.email})`, order.email));
  // o aviso e a volta do comprador podem chegar juntos: só o primeiro grava e envia o e-mail
  const updated = await db
    .update(payment)
    .set({ status: "paid", paidAt: new Date(), method: checked.method, userId: account?.id ?? null })
    .where(and(eq(payment.id, orderId), eq(payment.status, "pending")))
    .returning({ id: payment.id });
  if (updated.length && !account) waitUntil(sendAccessEmail(order.email, signupLink(orderId)));
  return true;
}

/** Liga o pagamento à conta recém-criada. */
export async function claimOrder(orderId: string, userId: string) {
  await getDb()
    .update(payment)
    .set({ userId })
    .where(and(eq(payment.id, orderId), sql`${payment.userId} is null`));
}
