// Cálculo de recria e engorda, portado do index.html original.
// tests/simulator.test.ts compara os dois resultado por resultado.

export type Mode = "gordo" | "magro";
export type Unit = "arroba" | "kg" | "cab";

export const DEFAULTS = {
  qtd: 100,
  valor: 3600,
  frete: 60,
  sanid: 40,
  pini: 200,
  modo: "gordo" as Mode,
  pmagro: 400,
  unid: "arroba" as Unit,
  pfim: 390,
  gmd: 0.6,
  rend: 52,
  arroba: 390,
  mort: 1,
  funrural: 1.63,
  terra: 60,
  outras: 20,
  cdi: 13.66,
  pfr: 330,
  prod1: "Proteinado",
  pct1: 0.1,
  preco1: 2.8,
  eng: true,
  prod2: "Proteico energético",
  pct2: 0.3,
  preco2: 2.4,
  gmd2: 0.9,
};

export type Inputs = typeof DEFAULTS;
export type NumberKey = { [K in keyof Inputs]: Inputs[K] extends number ? K : never }[keyof Inputs];

/** Campo vazio (NaN) conta como zero, como no original. */
const n = (v: number) => (Number.isNaN(v) ? 0 : v);

function phase(w0: number, w1: number, g: number, p: number, price: number) {
  if (w1 <= w0 || g <= 0) return { d: 0, kg: 0, cost: 0, kgd: 0 };
  const d = (w1 - w0) / g;
  const kg = (p / 100) * ((w0 + w1) / 2) * d;
  return { d, kg, cost: kg * price, kgd: kg / d };
}

/** Simula um cenário com o preço de venda `price`; `k` multiplica o ganho de peso diário. */
export function simulate(s: Inputs, price: number, k = 1) {
  const mag = s.modo === "magro";
  const eng = s.eng && !mag;
  const pi = n(s.pini);
  const pf = mag ? n(s.pfr) : n(s.pfim);
  const g = n(s.gmd) * k;
  const pr = eng ? n(s.pfr) : pf;
  const g2 = (n(s.gmd2) > 0 ? n(s.gmd2) : n(s.gmd)) * k;
  const r1 = phase(pi, pr, g, n(s.pct1), n(s.preco1));
  const r2 = eng ? phase(pr, pf, g2, n(s.pct2), n(s.preco2)) : { d: 0, kg: 0, cost: 0, kgd: 0 };
  const dias = r1.d + r2.d;
  const meses = dias / 30;
  const terra = n(s.terra) * meses;
  const outras = n(s.outras) * meses;
  const up = n(s.valor) + n(s.frete) + n(s.sanid);
  const oper = terra + outras + r1.cost + r2.cost;
  const custo = up + oper;
  const arr = mag ? pf / 30 : (pf * n(s.rend)) / 100 / 15;
  const arrP = mag ? (pf - pi) / 30 : ((pf - pi) * n(s.rend)) / 100 / 15;
  const un = mag ? (s.unid === "kg" ? pf : s.unid === "cab" ? 1 : pf / 30) : arr;
  const bruta = un * price * (1 - n(s.mort) / 100);
  const receita = bruta * (1 - n(s.funrural) / 100);
  const lucro = receita - custo;
  const cdi = n(s.cdi) / 100;
  const oport = (up + oper / 2) * (Math.pow(1 + cdi, meses / 12) - 1);
  const lcdi = lucro - oport;
  const roi = custo ? lucro / custo : 0;
  const marg = receita ? lucro / receita : 0;
  return {
    r1, r2, pr, pi, pf, dias, meses, terra, outras, up, oper, custo, arr, arrP, receita, lucro, marg,
    mm: meses ? marg / meses : 0,
    oport,
    lcdi,
    rm: meses && 1 + roi > 0 ? Math.pow(1 + roi, 1 / meses) - 1 : 0,
    cm: Math.pow(1 + cdi, 1 / 12) - 1,
    gm: dias ? (pf - pi) / dias : 0,
    un,
    eq: un ? custo / (un * (1 - n(s.mort) / 100) * (1 - n(s.funrural) / 100)) : 0,
    cpa: arrP ? (terra + outras + r1.cost + r2.cost + n(s.sanid)) / arrP : 0,
  };
}

export type Result = ReturnType<typeof simulate>;

export const salePrice = (s: Inputs) => n(s.modo === "magro" ? s.pmagro : s.arroba);

/** Menor ganho diário para não dar prejuízo, ou null se não fecha nem com ganho alto. */
export function minDailyGain(s: Inputs, price: number) {
  const profit = (k: number) => simulate(s, price, k).lucro;
  let lo = 0.05;
  let hi = 4;
  if (profit(hi) < 0) return null;
  if (profit(lo) >= 0) return lo * n(s.gmd);
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (profit(mid) >= 0) hi = mid;
    else lo = mid;
  }
  return simulate(s, price, hi).gm;
}

export function warnings(s: Inputs) {
  const mag = s.modo === "magro";
  const pi = n(s.pini);
  const pr = n(s.pfr);
  const pf = mag ? pr : n(s.pfim);
  const list: string[] = [];
  if (pf <= pi) list.push("O peso final precisa ser maior que o peso inicial.");
  if (n(s.gmd) <= 0) list.push("Informe o ganho de peso por dia (maior que zero).");
  if (s.eng && !mag && !(pr > pi && pr < pf)) {
    list.push("O peso ao fim da recria precisa ficar entre o peso inicial e o peso final.");
  }
  return list;
}

/** Cinco preços de venda em volta do atual. */
export function priceSteps(s: Inputs) {
  const step = s.modo === "magro" ? (s.unid === "kg" ? 1 : s.unid === "cab" ? 100 : 20) : 20;
  const price = salePrice(s);
  return [-2, -1, 0, 1, 2].map((d) => price + d * step).filter((x) => x > 0);
}
