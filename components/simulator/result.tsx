"use client";

import { Button, Label, Slider } from "@heroui/react";
import { AnimatedNumber } from "@/components/animated-number";
import { brl, num, pct } from "@/lib/format";
import { costs, priceUnit, verdict } from "@/lib/report";
import { minDailyGain, priceSteps, salePrice, simulate, warnings, type Inputs, type NumberKey, type Result } from "@/lib/simulator";
import { More } from "./fields";

export function status(r: Result) {
  if (r.lucro < 0) return { tone: "bg-red-100 text-red-900", text: verdict(r) };
  if (r.lcdi < 0) return { tone: "bg-amber-100 text-amber-900", text: verdict(r) };
  return { tone: "bg-green-100 text-green-900", text: verdict(r) };
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border flex justify-between gap-3 border-b py-2 last:border-0">
      <span className="text-muted">{label}</span>
      <b className="text-right">{value}</b>
    </div>
  );
}

type WhatIf = { key: NumberKey; label: string; min: number; max: number; step: number; money?: boolean };

function whatIfSliders(s: Inputs): WhatIf[] {
  const price: WhatIf =
    s.modo !== "magro"
      ? { key: "arroba", label: "Preço da arroba", min: 250, max: 550, step: 1, money: true }
      : s.unid === "kg"
        ? { key: "pmagro", label: "Preço por quilo vivo", min: 8, max: 20, step: 0.1, money: true }
        : s.unid === "cab"
          ? { key: "pmagro", label: "Preço por cabeça na venda", min: 2000, max: 7000, step: 50, money: true }
          : { key: "pmagro", label: "Preço da arroba viva", min: 250, max: 550, step: 1, money: true };
  const phased = s.eng && s.modo !== "magro" && s.gmd2 > 0;
  return [
    price,
    { key: "gmd", label: phased ? "Ganho por dia na recria (kg)" : "Ganho de peso por dia (kg)", min: 0.2, max: 1.4, step: 0.05 },
    { key: "valor", label: "Preço de compra por cabeça", min: 2000, max: 6000, step: 50, money: true },
  ];
}

export function ResultView(props: {
  s: Inputs;
  /** Valores sem as mudanças do "E se mudar?" */
  base: Inputs;
  onWhatIf: (key: NumberKey, value: number) => void;
  onClearWhatIf: () => void;
}) {
  const { s } = props;
  const problems = warnings(s);
  const mag = s.modo === "magro";
  const price = salePrice(s);
  const r = simulate(s, price);
  const q = Number.isNaN(s.qtd) ? 0 : s.qtd;
  const unit = priceUnit(s);
  const st = status(r);
  const minGain = minDailyGain(s, price);
  const changed = JSON.stringify(s) !== JSON.stringify(props.base);
  const valor = Number.isNaN(s.valor) ? 0 : s.valor;

  return (
    <div className="stagger flex flex-col gap-4">
      {problems.length > 0 && (
        <div role="alert" className="rounded-2xl bg-red-100 p-4 font-semibold text-red-900">
          {problems.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      )}

      <section className={`rounded-3xl p-5 transition-colors duration-500 ${st.tone}`} aria-live="polite">
        <p key={st.text} className="enter text-lg font-bold">
          {st.text}
        </p>
        <p className="mt-1 text-4xl font-extrabold">
          <AnimatedNumber value={r.lucro * q} format={brl} />
        </p>
        <p>Resultado do lote de {num(q, 0)} cabeças</p>
        <p className="mt-2 text-lg font-bold">{brl(r.lucro)} por cabeça em {num(r.meses)} meses</p>
        <p className="text-sm">
          Rendimento ao mês: {pct(r.rm)} (CDI: {pct(r.cm)}) · Margem ao mês: {pct(r.mm)} · Margem total: {pct(r.marg)}
        </p>
      </section>

      <section className="bg-surface flex flex-col gap-4 rounded-3xl p-5 shadow-sm">
        <h2 className="text-xl font-bold">Testar outros valores</h2>
        {whatIfSliders(s).map((w) => {
          const value = Number.isNaN(s[w.key]) ? 0 : s[w.key];
          const start = Number.isNaN(props.base[w.key]) ? 0 : props.base[w.key];
          return (
            <Slider
              key={w.key}
              className="w-full"
              minValue={Math.min(w.min, Math.floor(start))}
              maxValue={Math.max(w.max, Math.ceil(start))}
              step={w.step}
              value={value}
              onChange={(v) => props.onWhatIf(w.key, v as number)}
            >
              <div className="flex justify-between gap-2">
                <Label className="text-base font-semibold">{w.label}</Label>
                <b>{w.money ? brl(value) : num(value, 2)}</b>
              </div>
              <Slider.Track>
                <Slider.Fill />
                <Slider.Thumb />
              </Slider.Track>
            </Slider>
          );
        })}
        {changed && (
          <Button variant="outline" fullWidth className="h-12 text-base" onPress={props.onClearWhatIf}>
            Desfazer o teste
          </Button>
        )}
      </section>

      <section className="bg-surface rounded-3xl px-5 py-3 shadow-sm">
        <Row label={`Preço de venda para empatar, ${unit}`} value={brl(r.eq)} />
        <Row label="Preço máximo de compra sem prejuízo" value={"≈\u00a0" + brl(valor + r.lucro)} />
        <Row label="Preço máximo de compra para superar o CDI" value={"≈\u00a0" + brl(valor + r.lcdi)} />
        <Row label="Ganho mínimo por dia sem prejuízo" value={minGain == null ? "prejuízo mesmo com ganho alto" : num(minGain, 2) + "\u00a0kg"} />
      </section>

      <section className="bg-surface rounded-3xl px-5 py-2 shadow-sm">
        <More title="Resumo da conta">
          <p>
            Compra de <b>{num(q, 0)}</b> animais de <b>{num(r.pi, 0)} kg</b>, a <b>{brl(valor)}</b> cada. Prazo de{" "}
            <b>{num(r.dias, 0)} dias</b>. No período, cada animal custa mais <b>{brl(r.custo - valor)}</b> (pasto,
            suplemento, sanidade, frete e outras despesas) e chega a <b>{num(r.pf, 0)} kg</b> (<b>{num(r.arr, 2)} @</b>).
          </p>
          <p>
            Venda {mag ? "para outro fazendeiro" : "ao frigorífico"} a {brl(price)} {unit}. Descontados mortalidade e
            Funrural, entram <b>{brl(r.receita)}</b> por cabeça. O custo total é <b>{brl(r.custo)}</b> e o resultado,{" "}
            <b>{brl(r.lucro)}</b>.
          </p>
          <p>
            No CDI, o mesmo dinheiro renderia {brl(r.oport)} no período.{" "}
            <b>O gado rende {brl(Math.abs(r.lcdi))} {r.lcdi >= 0 ? "a mais" : "a menos"} que o CDI.</b>
          </p>
        </More>
        <More title="Custos por cabeça">
          {costs(s, r).map(([name, value]) => {
            const share = r.custo ? value / r.custo : 0;
            return (
              <div key={name}>
                <div className="flex justify-between gap-2 text-sm">
                  <span>{name}</span>
                  <b>{brl(value)} · {num(share * 100, 0)}%</b>
                </div>
                <div className="bg-default mt-1 h-2 overflow-hidden rounded">
                  <div className="grow-bar bg-accent h-full" style={{ width: `${share * 100}%` }} />
                </div>
              </div>
            );
          })}
          <Row label="Custo total" value={brl(r.custo)} />
        </More>
        <More title="Prazo e fases">
          <div>
            <Row label="Prazo total" value={`${num(r.dias, 0)} dias (${num(r.meses)} meses)`} />
            {r.r1.d > 0 && (
              <>
                <Row label="Recria" value={`${num(r.r1.d, 0)} dias · ${num(r.pi, 0)} → ${num(r.pr, 0)} kg`} />
                <Row label={`Consumo de ${s.prod1}`} value={`${num(r.r1.kgd, 2)} kg por dia · ${num(r.r1.kg)} kg no total`} />
              </>
            )}
            {r.r2.d > 0 && (
              <>
                <Row label="Engorda" value={`${num(r.r2.d, 0)} dias · ${num(r.pr, 0)} → ${num(r.pf, 0)} kg`} />
                <Row label={`Consumo de ${s.prod2}`} value={`${num(r.r2.kgd, 2)} kg por dia · ${num(r.r2.kg)} kg no total`} />
              </>
            )}
            <Row label="Ganho médio por dia no período" value={num(r.gm, 2) + " kg"} />
            <Row label={mag ? "Arrobas vivas na saída (30 kg)" : "Arrobas de carcaça na saída"} value={num(r.arr, 2) + " @"} />
          </div>
        </More>
        <More title="Números detalhados">
          <div>
            <Row label="Venda líquida por cabeça" value={brl(r.receita)} />
            <Row label="Lucro por cabeça" value={brl(r.lucro)} />
            <Row label="Quanto o CDI renderia" value={brl(r.oport)} />
            <Row label="Diferença para o CDI" value={brl(r.lcdi)} />
            <Row label="Custo por arroba produzida" value={brl(r.cpa)} />
            <Row label="Investimento no lote" value={brl(r.custo * q)} />
          </div>
        </More>
        <More title="Resultado por preço de venda">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs whitespace-nowrap">
              <thead>
                <tr className="border-border border-b">
                  <th className="py-2 text-left">Preço</th>
                  <th className="px-1">Por cabeça</th>
                  <th className="px-1">No lote</th>
                  <th>Margem ao mês</th>
                </tr>
              </thead>
              <tbody>
                {priceSteps(s).map((p) => {
                  const x = simulate(s, p);
                  const color = x.lucro >= 0 ? "text-green-800" : "text-red-700";
                  return (
                    <tr key={p} className={`border-border border-b ${p === price ? "font-bold" : ""}`}>
                      <td className="py-2 text-left">{brl(p)}</td>
                      <td className={`px-1 ${color}`}>{brl(x.lucro)}</td>
                      <td className={`px-1 ${color}`}>{brl(x.lucro * q)}</td>
                      <td>{pct(x.mm)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </More>
      </section>

      <p className="text-muted text-sm">
        Fontes dos exemplos: Cepea (arroba ~R$ 395 em SP, dez/2026), Scot Consultoria e Compre Rural (bezerro ~9,5 @ por cabeça;
        aluguel de pasto de R$ 60 a R$ 90/cab/30 dias), Banco Central (Selic 13,75%, CDI ~13,7% a.a.), Funrural PF (alíquota
        ajustada em abr/2026: confirme com seu contador). Não é recomendação de investimento.
      </p>
    </div>
  );
}
