// Operações de afiliados. Quem chama já conferiu quem é a pessoa.
import { and, count, desc, eq, isNotNull, sql } from "drizzle-orm";
import { account, affiliate, affiliateClick, payment, payout, user } from "@/db/schema";
import { isAdminEmail } from "./admin-account";
import { temporaryPassword } from "./admin-rules";
import { affiliateCode, attribute, releaseLimit, summarize } from "./affiliate-rules";
import { getAuth } from "./auth";
import { getDb } from "./db";

const columns = {
  id: affiliate.id,
  userId: affiliate.userId,
  name: user.name,
  email: user.email,
  code: affiliate.code,
  phone: affiliate.phone,
  pixKey: affiliate.pixKey,
  rateBps: affiliate.rateBps,
  notes: affiliate.notes,
  ownsAccount: affiliate.ownsAccount,
  pausedAt: affiliate.pausedAt,
  createdAt: affiliate.createdAt,
  blockedAt: user.blockedAt,
  lastAccessAt: user.lastAccessAt,
};

const select = () => getDb().select(columns).from(affiliate).innerJoin(user, eq(user.id, affiliate.userId));

export async function findAffiliate(id: string) {
  const [row] = await select().where(eq(affiliate.id, id));
  return row;
}

export async function affiliateOfUser(userId: string) {
  const [row] = await select().where(eq(affiliate.userId, userId));
  return row;
}

/** Endereço que o afiliado divulga. */
export const affiliateLink = (siteUrl: string, code: string) => `${siteUrl.replace(/\/+$/, "")}/?ref=${code}`;

const saleColumns = {
  affiliateId: payment.affiliateId,
  status: payment.status,
  commissionCents: payment.commissionCents,
  paidAt: payment.paidAt,
  payoutId: payment.payoutId,
};

export async function listAffiliates() {
  const db = getDb();
  const [affiliates, clicks, sales] = await Promise.all([
    select().orderBy(desc(affiliate.createdAt)),
    db.select({ id: affiliateClick.affiliateId, total: count() }).from(affiliateClick).groupBy(affiliateClick.affiliateId),
    db.select(saleColumns).from(payment).where(isNotNull(payment.affiliateId)),
  ]);
  return affiliates.map((item) => ({
    ...item,
    clicks: clicks.find((row) => row.id === item.id)?.total ?? 0,
    ...summarize(sales.filter((sale) => sale.affiliateId === item.id)),
  }));
}

/** Números, vendas (sem dados do comprador) e repasses de um afiliado. */
export async function affiliateReport(id: string) {
  const db = getDb();
  const [clicks, sales, payouts] = await Promise.all([
    db.$count(affiliateClick, eq(affiliateClick.affiliateId, id)),
    db
      .select({ ...saleColumns, id: payment.id })
      .from(payment)
      .where(eq(payment.affiliateId, id))
      .orderBy(desc(payment.paidAt)),
    db.select().from(payout).where(eq(payout.affiliateId, id)).orderBy(desc(payout.createdAt)),
  ]);
  return { clicks, sales, payouts, totals: summarize(sales) };
}

/**
 * Cria o afiliado. Se o e-mail já é de um cliente, a mesma conta ganha o painel e a senha não muda.
 */
export async function createAffiliate(data: {
  name: string;
  email: string;
  rateBps: number;
  phone: string;
  pixKey: string;
  notes: string;
}) {
  if (isAdminEmail(data.email)) return { error: "admin" as const };
  const db = getDb();
  const { name, email, ...fields } = data;
  const [found] = await db.select({ id: user.id }).from(user).where(eq(sql`lower(${user.email})`, email));
  if (found && (await db.$count(affiliate, eq(affiliate.userId, found.id)))) return { error: "exists" as const };

  let code = affiliateCode();
  while (await db.$count(affiliate, eq(affiliate.code, code))) code = affiliateCode();

  const id = crypto.randomUUID();
  const userId = found?.id ?? crypto.randomUUID();
  const insert = db.insert(affiliate).values({ ...fields, id, userId, code, ownsAccount: !found });
  if (found) {
    await insert;
    return { id, password: null };
  }
  const password = temporaryPassword();
  const hash = await (await getAuth().$context).password.hash(password);
  await db.batch([
    db.insert(user).values({ id: userId, name, email }),
    db.insert(account).values({ id: crypto.randomUUID(), accountId: userId, providerId: "credential", userId, password: hash }),
    insert,
  ]);
  return { id, password };
}

export async function updateAffiliate(
  id: string,
  userId: string,
  { name, ...fields }: { name: string; rateBps: number; phone: string; pixKey: string; notes: string },
) {
  const db = getDb();
  const updatedAt = new Date();
  await db.batch([
    db.update(affiliate).set({ ...fields, updatedAt }).where(eq(affiliate.id, id)),
    db.update(user).set({ name, updatedAt }).where(eq(user.id, userId)),
  ]);
}

export async function setPixKey(userId: string, pixKey: string) {
  const rows = await getDb()
    .update(affiliate)
    .set({ pixKey, updatedAt: new Date() })
    .where(eq(affiliate.userId, userId))
    .returning({ id: affiliate.id });
  return rows.length > 0;
}

export async function setPaused(id: string, paused: boolean) {
  await getDb()
    .update(affiliate)
    .set({ pausedAt: paused ? new Date() : null, updatedAt: new Date() })
    .where(eq(affiliate.id, id));
}

export async function hasHistory(id: string) {
  const db = getDb();
  const totals = await Promise.all([
    db.$count(affiliateClick, eq(affiliateClick.affiliateId, id)),
    db.$count(payment, eq(payment.affiliateId, id)),
    db.$count(payout, eq(payout.affiliateId, id)),
  ]);
  return totals.some(Boolean);
}

/** Só para quem nunca teve clique, venda ou repasse. Leva junto a conta criada para ele, se não foi usada. */
export async function deleteAffiliate(item: { id: string; userId: string; ownsAccount: boolean }) {
  if (await hasHistory(item.id)) return false;
  const db = getDb();
  await db.delete(affiliate).where(eq(affiliate.id, item.id));
  if (item.ownsAccount) {
    await db.delete(user).where(
      and(
        eq(user.id, item.userId),
        sql`not exists (select 1 from simulation where user_id = ${user.id})`,
        sql`not exists (select 1 from payment where user_id = ${user.id})`,
      ),
    );
  }
  return true;
}

/**
 * Registra o repasse de tudo que já foi liberado. Devolve o valor, ou 0 se não havia o que pagar.
 * É um comando só: dois cliques juntos não pagam a mesma venda duas vezes.
 */
export async function registerPayout(affiliateId: string) {
  const id = crypto.randomUUID();
  const result = await getDb().execute(sql`
    with due as (
      update payment set payout_id = ${id}
      where affiliate_id = ${affiliateId} and status = 'paid' and payout_id is null
        and paid_at <= ${releaseLimit().toISOString()} and commission_cents > 0
      returning commission_cents
    )
    insert into payout (id, affiliate_id, amount_cents)
    select ${id}, ${affiliateId}, sum(commission_cents) from due having count(*) > 0
    returning amount_cents
  `);
  return Number(result.rows[0]?.amount_cents ?? 0);
}

/** Conta o clique e diz se o código vale. Repetir no mesmo dia não soma. */
export async function recordClick(code: string, visitor: string) {
  const db = getDb();
  const [found] = await db
    .select({ id: affiliate.id })
    .from(affiliate)
    .where(and(eq(affiliate.code, code), sql`${affiliate.pausedAt} is null`));
  if (!found) return false;
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
  await db.insert(affiliateClick).values({ affiliateId: found.id, day, visitor }).onConflictDoNothing();
  return true;
}

/**
 * Para o checkout (última fase): com o código do cookie "ref", devolve o afiliado e a comissão
 * a gravar junto do pagamento, ou null se a venda não é de afiliado.
 */
export async function attributeSale(code: string | undefined, buyerEmail: string, amountCents: number) {
  if (!code) return null;
  const [found] = await select().where(eq(affiliate.code, code));
  return attribute(found, buyerEmail, amountCents);
}
