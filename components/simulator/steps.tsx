"use client";

import { Switch } from "@heroui/react";
import type { Inputs } from "@/lib/simulator";
import { Choice, More, Num, Text } from "./fields";

type Props = { s: Inputs; set: <K extends keyof Inputs>(key: K, value: Inputs[K]) => void };

export const STEPS = ["Compra do gado", "Engorda e venda", "Custos de manutenção"];

function Purchase({ s, set }: Props) {
  return (
    <>
      <p className="text-muted text-base">Os valores abaixo são um exemplo de dezembro de 2026. Informe os seus.</p>
      <Num stepper label="Quantidade de animais" value={s.qtd} onChange={(v) => set("qtd", v)} />
      <Num money label="Preço de compra por cabeça" hint="Referência: um bezerro de 200 kg vale cerca de 9,5 arrobas." value={s.valor} onChange={(v) => set("valor", v)} />
      <Num label="Peso na chegada (kg)" value={s.pini} onChange={(v) => set("pini", v)} />
      <More title="Frete e sanidade">
        <Num money label="Frete e comissão na compra, por cabeça" value={s.frete} onChange={(v) => set("frete", v)} />
        <Num money label="Sanidade, por cabeça" hint="Vacinas, vermífugo, carrapaticida." value={s.sanid} onChange={(v) => set("sanid", v)} />
      </More>
    </>
  );
}

function Performance({ s, set }: Props) {
  const lean = s.modo === "magro";
  return (
    <>
      <Choice
        label="Tipo de venda"
        value={s.modo}
        onChange={(v) => set("modo", v)}
        options={[["gordo", "Boi gordo para o frigorífico"], ["magro", "Boi magro para outro fazendeiro"]]}
      />
      {lean ? (
        <>
          <Num label="Peso na venda (kg)" hint="Peso ao fim da recria." value={s.pfr} onChange={(v) => set("pfr", v)} />
          <Choice
            label="Preço por"
            value={s.unid}
            onChange={(v) => set("unid", v)}
            options={[["arroba", "Arroba viva (30 kg)"], ["kg", "Quilo vivo"], ["cab", "Cabeça"]]}
          />
          <Num money label="Preço de venda" value={s.pmagro} onChange={(v) => set("pmagro", v)} />
        </>
      ) : (
        <>
          <Num label="Peso na venda (kg)" hint="Peso na balança da fazenda." value={s.pfim} onChange={(v) => set("pfim", v)} />
          <Num money label="Preço da arroba" hint="Valor pago pelo frigorífico na sua região." value={s.arroba} onChange={(v) => set("arroba", v)} />
        </>
      )}
      <Num label="Ganho de peso por dia (kg)" hint="Média por animal." value={s.gmd} onChange={(v) => set("gmd", v)} />
      <More title="Rendimento, mortalidade e impostos">
        {!lean && <Num label="Rendimento de carcaça (%)" hint="Em machos, fica geralmente entre 50% e 54%." value={s.rend} onChange={(v) => set("rend", v)} />}
        <Num label="Mortalidade (%)" hint="Percentual de animais que morrem no período." value={s.mort} onChange={(v) => set("mort", v)} />
        <Num label="Funrural e impostos na venda (%)" hint="Confirme a alíquota com seu contador." value={s.funrural} onChange={(v) => set("funrural", v)} />
      </More>
    </>
  );
}

function Upkeep({ s, set }: Props) {
  const lean = s.modo === "magro";
  return (
    <>
      <Num money label="Pasto, por cabeça ao mês" hint="Aluguel do pasto, ou quanto a terra renderia em outro uso." value={s.terra} onChange={(v) => set("terra", v)} />
      <Num money label="Outras despesas, por cabeça ao mês" hint="Mão de obra, energia, manutenção." value={s.outras} onChange={(v) => set("outras", v)} />
      <More title="Suplemento na recria">
        <Text label="Produto" value={s.prod1} onChange={(v) => set("prod1", v)} />
        {!lean && <Num label="Peso ao fim da recria (kg)" hint="Peso em que a engorda começa." value={s.pfr} onChange={(v) => set("pfr", v)} />}
        <Num label="% do peso vivo por dia" hint="Exemplo: 0,1% de um animal de 300 kg são 300 g por dia." value={s.pct1} onChange={(v) => set("pct1", v)} />
        <Num money label="Preço do produto, por kg" value={s.preco1} onChange={(v) => set("preco1", v)} />
      </More>
      {!lean && (
        <More title="Engorda (opcional)">
          <Switch className="flex-row items-center gap-3" isSelected={s.eng} onChange={(v) => set("eng", v)}>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Switch.Content className="flex min-h-12 items-center text-base">Incluir engorda até o peso de venda</Switch.Content>
          </Switch>
          {s.eng && (
            <>
              <Text label="Produto" value={s.prod2} onChange={(v) => set("prod2", v)} />
              <Num label="% do peso vivo por dia" value={s.pct2} onChange={(v) => set("pct2", v)} />
              <Num money label="Preço do produto, por kg" value={s.preco2} onChange={(v) => set("preco2", v)} />
              <Num label="Ganho por dia na engorda (kg)" hint="Em branco, vale o ganho por dia da recria." value={s.gmd2} onChange={(v) => set("gmd2", v)} />
            </>
          )}
        </More>
      )}
      <More title="Comparação com o banco">
        <Num label="CDI (% ao ano)" hint="Quanto o mesmo dinheiro renderia aplicado no banco." value={s.cdi} onChange={(v) => set("cdi", v)} />
      </More>
    </>
  );
}

export function StepFields({ step, ...props }: Props & { step: number }) {
  const Step = [Purchase, Performance, Upkeep][step];
  return <Step {...props} />;
}
