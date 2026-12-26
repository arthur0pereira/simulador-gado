// Regras do checkout que não dependem do servidor, para poderem ser testadas.

/** Quantos pedidos sem pagamento um mesmo e-mail pode abrir por hora. */
export const PENDING_PER_HOUR = 5;

const ORDER = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const isOrderId = (value: unknown): value is string => typeof value === "string" && ORDER.test(value);

export function parseCheckout(body: unknown) {
  const { email } = (body ?? {}) as { email?: unknown };
  if (typeof email !== "string") return null;
  const value = email.trim().toLowerCase();
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : null;
}

/** O que identifica uma cobrança paga: vem no aviso (webhook) ou na volta do comprador ao site. */
export type Receipt = { orderId: string; transaction: string; slug: string };

const code = (value: unknown) => (typeof value === "string" && /^[\w-]{1,200}$/.test(value) ? value : null);

/** Aceita o corpo do webhook (invoice_slug) e os parâmetros da volta (slug). */
export function parseReceipt(body: unknown): Receipt | null {
  const data = (body ?? {}) as Record<string, unknown>;
  const orderId = data.order_nsu;
  const transaction = code(data.transaction_nsu);
  const slug = code(data.invoice_slug ?? data.slug);
  return isOrderId(orderId) && transaction && slug ? { orderId, transaction, slug } : null;
}

export function linkRequest(order: {
  handle: string;
  orderId: string;
  email: string;
  amountCents: number;
  siteUrl: string;
  webhookSecret: string;
  hasApiKey: boolean;
}) {
  const site = order.siteUrl.replace(/\/+$/, "");
  const key = order.webhookSecret ? `?key=${encodeURIComponent(order.webhookSecret)}` : "";
  return {
    handle: order.handle,
    order_nsu: order.orderId,
    items: [{ quantity: 1, price: order.amountCents, description: "Lote Certo - acesso ao simulador" }],
    customer: { email: order.email },
    redirect_url: `${site}/pagamento`,
    // produto digital: sem etapa de entrega. 0 parcelas por nossa conta: as taxas do cartão (até 12x, já no 1x)
    // são somadas para o comprador. A InfinitePay só aceita `options` com a chave da API.
    ...(order.hasApiKey && { options: { require_delivery_address: false, assured_installments: 0 } }),
    // a InfinitePay não alcança o computador local: sem https, a confirmação vem só pela volta do comprador
    ...(site.startsWith("https://") && { webhook_url: `${site}/api/checkout/webhook${key}` }),
  };
}

/** O endereço da página de pagamento. O nome do campo não está na documentação, daí as alternativas. */
export function linkUrl(body: unknown) {
  const data = (body ?? {}) as Record<string, unknown>;
  const url = data.url ?? data.checkout_url ?? data.link;
  return typeof url === "string" && url.startsWith("https://") ? url : null;
}

/**
 * Lê a resposta do payment_check. Só vale se estiver pago e o valor for o do pedido
 * (paid_amount pode ser maior, quando o comprador assume o parcelamento).
 */
export function checkedPayment(body: unknown, amountCents: number) {
  const data = (body ?? {}) as Record<string, unknown>;
  if (data.success !== true || data.paid !== true || data.amount !== amountCents) return null;
  const method = data.capture_method === "pix" ? "pix" : data.capture_method === "credit_card" ? "card" : null;
  return { method } as const;
}

/** O que dizer a quem tenta criar a conta com este pedido; null se pode. */
export function claimProblem(
  order: { email: string; status: "pending" | "paid" | "refunded"; userId: string | null } | undefined,
  email: string,
) {
  if (!order || order.status !== "paid") return "Não encontramos um pagamento aprovado para este cadastro.";
  if (order.userId) return "Este pagamento já foi usado. Entre com seu e-mail e senha.";
  if (order.email !== email.trim().toLowerCase()) return "Use o mesmo e-mail informado na compra.";
  return null;
}
