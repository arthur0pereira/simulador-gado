// Textos e linhas do resultado, usados na tela e no PDF.
import { brl, num, pct } from "./format.ts";
import { minDailyGain, priceSteps, salePrice, simulate, type Inputs, type Result } from "./simulator.ts";

export type Row = [label: string, value: string];

export function verdict(r: Result) {
  if (r.lucro < 0) return "Este lote dá prejuízo";
  if (r.lcdi < 0) return "Dá lucro, mas rende menos que o CDI";
  return "Dá lucro e rende mais que o CDI";
}

export const priceUnit = (s: Inputs) =>
  s.modo === "magro"
    ? { arroba: "por arroba viva (30 kg)", kg: "por kg vivo", cab: "por cabeça" }[s.unid]
    : "por arroba de carcaça";

const n = (v: number) => (Number.isNaN(v) ? 0 : v);

/** Para onde vai o dinheiro, por cabeça. */
export function costs(s: Inputs, r: Result): [string, number][] {
  return [
    ["Compra do animal", n(s.valor)],
    ["Frete, comissão e sanidade", r.up - n(s.valor)],
    ["Pasto", r.terra],
    ["Outras despesas", r.outras],
    ["Suplemento na recria", r.r1.cost],
    ...(s.eng && s.modo !== "magro" ? [["Suplemento na engorda", r.r2.cost] as [string, number]] : []),
  ];
}

function inputRows(s: Inputs): Row[] {
  const lean = s.modo === "magro";
  const value = (v: number) => (Number.isNaN(v) ? "não informado" : num(v, Number.isInteger(v) ? 0 : 2));
  const money = (v: number) => (Number.isNaN(v) ? "não informado" : brl(v));
  const rows: Row[] = [
    ["Quantidade de animais", value(s.qtd)],
    ["Preço de compra por cabeça", money(s.valor)],
    ["Peso na chegada (kg)", value(s.pini)],
    ["Frete e comissão por cabeça", money(s.frete)],
    ["Sanidade por cabeça", money(s.sanid)],
    ["Venda", lean ? "Boi magro para outro fazendeiro" : "Boi gordo para o frigorífico"],
    ["Peso na venda (kg)", value(lean ? s.pfr : s.pfim)],
    [`Preço de venda ${priceUnit(s)}`, money(lean ? s.pmagro : s.arroba)],
    ["Ganho de peso por dia (kg)", value(s.gmd)],
    ...(lean ? [] : [["Rendimento de carcaça (%)", value(s.rend)] as Row]),
    ["Mortalidade (%)", value(s.mort)],
    ["Funrural e impostos na venda (%)", value(s.funrural)],
    ["Pasto por cabeça ao mês", money(s.terra)],
    ["Outras despesas por cabeça ao mês", money(s.outras)],
    ["Suplemento na recria", s.prod1],
    ["Consumo (% do peso vivo por dia)", value(s.pct1)],
    ["Preço do suplemento por kg", money(s.preco1)],
  ];
  if (!lean && s.eng) {
    rows.push(
      ["Peso ao fim da recria (kg)", value(s.pfr)],
      ["Suplemento na engorda", s.prod2],
      ["Consumo na engorda (% do peso vivo por dia)", value(s.pct2)],
      ["Preço do suplemento da engorda por kg", money(s.preco2)],
      ["Ganho por dia na engorda (kg)", value(s.gmd2)],
    );
  }
  rows.push(["CDI (% ao ano)", value(s.cdi)]);
  return rows;
}

export function buildReport(s: Inputs) {
  const price = salePrice(s);
  const r = simulate(s, price);
  const q = n(s.qtd);
  const minGain = minDailyGain(s, price);

  return {
    verdict: verdict(r),
    profit: r.lucro,
    total: brl(r.lucro * q),
    summary: [
      `Resultado do lote de ${num(q, 0)} cabeças`,
      `${brl(r.lucro)} por cabeça em ${num(r.meses)} meses`,
      `Rendimento ao mês: ${pct(r.rm)} (CDI: ${pct(r.cm)}). Margem ao mês: ${pct(r.mm)}. Margem total: ${pct(r.marg)}.`,
    ],
    main: [
      [`Preço de venda para empatar, ${priceUnit(s)}`, brl(r.eq)],
      ["Preço máximo de compra sem prejuízo", brl(n(s.valor) + r.lucro)],
      ["Preço máximo de compra para superar o CDI", brl(n(s.valor) + r.lcdi)],
      ["Ganho mínimo por dia sem prejuízo", minGain == null ? "prejuízo mesmo com ganho alto" : num(minGain, 2) + " kg"],
      ["Prazo total", `${num(r.dias, 0)} dias (${num(r.meses)} meses)`],
      [s.modo === "magro" ? "Arrobas vivas na saída (30 kg)" : "Arrobas de carcaça na saída", num(r.arr, 2) + " @"],
      ["Venda líquida por cabeça", brl(r.receita)],
      ["Custo total por cabeça", brl(r.custo)],
      ["Custo por arroba produzida", brl(r.cpa)],
      ["Quanto o CDI renderia por cabeça", brl(r.oport)],
      ["Investimento no lote", brl(r.custo * q)],
    ] as Row[],
    costs: costs(s, r).map(([name, v]): Row => [name, `${brl(v)} (${num(r.custo ? (v / r.custo) * 100 : 0, 0)}%)`]),
    prices: priceSteps(s).map((p) => {
      const x = simulate(s, p);
      return [brl(p), brl(x.lucro), brl(x.lucro * q), pct(x.mm)];
    }),
    inputs: inputRows(s),
  };
}
