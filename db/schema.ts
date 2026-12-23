import { bigint, boolean, date, index, integer, jsonb, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at").notNull().defaultNow();
const updatedAt = () => timestamp("updated_at").notNull().defaultNow();

// Tabelas do Better Auth. As chaves (camelCase) são os nomes que ele espera.
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  // preenchidas pelo painel do administrador
  blockedAt: timestamp("blocked_at"),
  lastAccessAt: timestamp("last_access_at"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_id_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("account_user_id_idx").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

// Simulações salvas pelo cliente. Guarda só os dados digitados; o resultado é recalculado.
export const simulation = pgTable(
  "simulation",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    inputs: jsonb("inputs").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("simulation_user_id_idx").on(t.userId)],
);

// Erros do servidor e do navegador, lidos no painel do administrador.
export const errorLog = pgTable(
  "error_log",
  {
    id: text("id").primaryKey(),
    source: text("source", { enum: ["server", "browser"] }).notNull(),
    message: text("message").notNull(),
    stack: text("stack").notNull().default(""),
    path: text("path").notNull().default(""),
    userAgent: text("user_agent").notNull().default(""),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    // vazio enquanto o administrador não abriu o menu de erros
    seenAt: timestamp("seen_at"),
  },
  (t) => [index("error_log_created_at_idx").on(t.createdAt)],
);

// Afiliados. A conta de login é a mesma tabela user dos clientes.
export const affiliate = pgTable("affiliate", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().unique().references(() => user.id, { onDelete: "cascade" }),
  code: text("code").notNull().unique(), // o ?ref= do link
  phone: text("phone").notNull().default(""),
  pixKey: text("pix_key").notNull().default(""),
  rateBps: integer("rate_bps").notNull(), // 2000 = 20%
  notes: text("notes").notNull().default(""), // só o administrador vê
  ownsAccount: boolean("owns_account").notNull(), // a conta foi criada junto com o afiliado
  pausedAt: timestamp("paused_at"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// Um clique por visitante por dia. O visitante é um número sorteado num cookie; o IP não é guardado.
export const affiliateClick = pgTable(
  "affiliate_click",
  {
    affiliateId: text("affiliate_id").notNull().references(() => affiliate.id, { onDelete: "cascade" }),
    day: date("day").notNull(), // no fuso de São Paulo
    visitor: text("visitor").notNull(),
  },
  (t) => [primaryKey({ columns: [t.affiliateId, t.day, t.visitor] })],
);

// Repasses feitos a um afiliado. As vendas cobertas apontam para cá.
export const payout = pgTable(
  "payout",
  {
    id: text("id").primaryKey(),
    affiliateId: text("affiliate_id").notNull().references(() => affiliate.id),
    amountCents: integer("amount_cents").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("payout_affiliate_id_idx").on(t.affiliateId)],
);

// Pagamentos do acesso. O checkout (última fase) é quem vai gravar aqui.
export const payment = pgTable(
  "payment",
  {
    id: text("id").primaryKey(), // o order_nsu enviado à InfinitePay
    email: text("email").notNull(),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    amountCents: integer("amount_cents").notNull(),
    method: text("method", { enum: ["pix", "card"] }),
    status: text("status", { enum: ["pending", "paid", "refunded"] }).notNull().default("pending"),
    createdAt: createdAt(),
    paidAt: timestamp("paid_at"),
    // origem da venda; a comissão é calculada e guardada na hora, para o percentual poder mudar depois
    affiliateId: text("affiliate_id").references(() => affiliate.id),
    commissionCents: integer("commission_cents").notNull().default(0),
    payoutId: text("payout_id").references(() => payout.id),
  },
  (t) => [index("payment_created_at_idx").on(t.createdAt), index("payment_affiliate_id_idx").on(t.affiliateId)],
);

// Configurações de venda editadas pelo painel: uma linha só. Chaves de API ficam na env, nunca aqui.
export const setting = pgTable("setting", {
  id: text("id").primaryKey(),
  priceCents: integer("price_cents").notNull(),
  infinitepayHandle: text("infinitepay_handle").notNull(),
  updatedAt: updatedAt(),
});

// Erros de login seguidos, para travar quem fica adivinhando senha (lib/login-attempts.ts).
export const loginAttempt = pgTable("login_attempt", {
  key: text("key").primaryKey(),
  failures: integer("failures").notNull(),
  lastFailure: bigint("last_failure", { mode: "number" }).notNull(),
  lockedUntil: bigint("locked_until", { mode: "number" }).notNull(),
});
