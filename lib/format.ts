export const brl = (v: number) =>
  (v < 0 ? "-" : "") +
  "R$\u00a0" +
  Math.abs(v).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const num = (v: number, d = 1) =>
  v.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });

export const pct = (v: number) => num(v * 100) + "%";
