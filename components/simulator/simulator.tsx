"use client";

import { Button, I18nProvider } from "@heroui/react";
import { useEffect, useState } from "react";
import { AnimatedNumber } from "@/components/animated-number";
import { brl } from "@/lib/format";
import { parseInputs } from "@/lib/inputs";
import { changeScreen } from "@/lib/motion";
import { DEFAULTS, salePrice, simulate, warnings, type Inputs, type NumberKey } from "@/lib/simulator";
import { ResultView, status } from "./result";
import { SavePanel, type Saved } from "./save-panel";
import { StepFields, STEPS } from "./steps";

const RESULT = STEPS.length;

/** Rascunho guardado no aparelho. */
function load(key: string): { inputs: Inputs; step: number; saved: Saved | null } {
  try {
    const draft = JSON.parse(localStorage.getItem(key) ?? "null");
    return { inputs: parseInputs(draft?.inputs), step: draft?.done ? RESULT : 0, saved: draft?.saved ?? null };
  } catch {
    // dado salvo ilegível: começa pelos valores de exemplo
    return { inputs: { ...DEFAULTS }, step: 0, saved: null };
  }
}

/** `opened` é a simulação escolhida em "Minhas simulações". */
export function Simulator({ userId, opened }: { userId: string; opened?: Saved & { inputs: unknown } }) {
  const key = `simulador-v1:${userId}`;
  const [inputs, setInputs] = useState<Inputs | null>(null);
  const [whatIf, setWhatIf] = useState<Partial<Inputs>>({});
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [saved, setSaved] = useState<Saved | null>(null);

  // o localStorage só existe no navegador
  useEffect(() => {
    const start = opened
      ? { inputs: parseInputs(opened.inputs), step: RESULT, saved: { id: opened.id, name: opened.name } }
      : load(key);
    setInputs(start.inputs);
    setStep(start.step);
    setDone(start.step === RESULT);
    setSaved(start.saved);
    // recarregar a página não deve desfazer o que for editado depois de abrir
    if (opened) window.history.replaceState(window.history.state, "", "/simulador");
  }, [key, opened?.id]);

  useEffect(() => {
    if (!inputs) return;
    try {
      localStorage.setItem(key, JSON.stringify({ inputs, done, saved }));
    } catch {
      // sem espaço ou em modo privado: segue sem guardar
    }
  }, [key, inputs, done, saved]);

  if (!inputs) {
    return (
      <div className="flex animate-pulse flex-col gap-4" role="status" aria-label="Carregando">
        <div className="bg-default h-8 w-2/3 rounded-xl" />
        <div className="bg-default h-64 rounded-3xl" />
      </div>
    );
  }

  const set = <K extends keyof Inputs>(name: K, value: Inputs[K]) => setInputs({ ...inputs, [name]: value });

  /** Vai para outro passo; `reset` volta antes aos valores de exemplo. */
  function go(next: number, reset = false) {
    changeScreen(next > step && !reset ? "forward" : "back", () => {
      if (reset) {
        setInputs({ ...DEFAULTS });
        setDone(false);
        setSaved(null);
      }
      setWhatIf({});
      setStep(next);
      if (next === RESULT) setDone(true);
      window.scrollTo(0, 0);
    });
  }

  const scenario = { ...inputs, ...whatIf };
  const preview = simulate(inputs, salePrice(inputs));
  const hasProblems = warnings(inputs).length > 0;
  const q = Number.isNaN(inputs.qtd) ? 0 : inputs.qtd;

  return (
    <I18nProvider locale="pt-BR">
      <div className="flex flex-col gap-6">
      {step === RESULT ? (
        <div className="vt-step flex flex-col gap-6">
          <h1 className="text-2xl font-bold">Resultado</h1>
          <ResultView
            s={scenario}
            base={inputs}
            onWhatIf={(name: NumberKey, value) => setWhatIf({ ...whatIf, [name]: value })}
            onClearWhatIf={() => setWhatIf({})}
          />
          <SavePanel
            inputs={scenario}
            saved={saved}
            disabled={warnings(scenario).length > 0}
            onSaved={(next) => {
              // o que foi salvo passa a ser "os meus números"
              setInputs(scenario);
              setWhatIf({});
              setSaved(next);
            }}
          />
          <Button variant="outline" fullWidth className="h-12 text-base" onPress={() => go(0)}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
              aria-hidden="true"
            >
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            Refazer simulação
          </Button>
        </div>
      ) : (
        <>
          <div className="vt-step flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <p className="text-accent font-bold">
              Passo {step + 1} de {STEPS.length}
            </p>
            <h1 className="text-3xl leading-tight font-extrabold">{STEPS[step]}</h1>
            <div className="grid grid-cols-3 gap-2" aria-hidden="true">
              {STEPS.map((title, i) => (
                <div key={title} className="bg-default h-2 overflow-hidden rounded-full">
                  <div className={`bg-accent h-full origin-left transition-transform duration-500 ${i <= step ? "scale-x-100" : "scale-x-0"}`} />
                </div>
              ))}
            </div>
          </div>
          <div className="bg-surface flex flex-col gap-5 rounded-3xl p-5 shadow-sm">
            <StepFields step={step} s={inputs} set={set} />
          </div>
          {step === 0 && (
            <Button variant="outline" fullWidth className="h-12 text-base" onPress={() => go(0, true)}>
              Usar valores de exemplo
            </Button>
          )}
          </div>
          <div className="vt-bar bg-background sticky bottom-0 flex flex-col gap-3 py-3">
            <div className={`flex flex-wrap items-center justify-between gap-x-3 rounded-2xl px-4 py-3 transition-colors duration-500 ${hasProblems ? "bg-red-100 text-red-900" : status(preview).tone}`} aria-live="polite">
              {hasProblems ? (
                warnings(inputs).map((p) => (
                  <p key={p} className="font-semibold">
                    {p}
                  </p>
                ))
              ) : (
                <>
                  <p className="text-sm font-semibold">Resultado parcial do lote</p>
                  <p className="text-2xl font-extrabold">
                    <AnimatedNumber value={preview.lucro * q} format={brl} />
                  </p>
                </>
              )}
            </div>
            <div className="flex gap-3">
              {step > 0 && (
                <Button variant="outline" className="h-14 px-6 text-lg" onPress={() => go(step - 1)}>
                  Voltar
                </Button>
              )}
              <Button fullWidth className="h-14 text-lg font-bold" onPress={() => go(step + 1)}>
                {step === RESULT - 1 ? "Ver resultado" : "Continuar"}
              </Button>
            </div>
          </div>
        </>
      )}
      </div>
    </I18nProvider>
  );
}
