"use client";

import { Description, Disclosure, Input, Label, NumberField, Radio, RadioGroup, TextField } from "@heroui/react";
import type { ReactNode } from "react";

const MONEY = { style: "currency", currency: "BRL" } as const;
const DECIMAL = { maximumFractionDigits: 3 } as const;

export function Num(props: {
  label: string;
  hint?: string;
  value: number;
  onChange: (value: number) => void;
  money?: boolean;
  stepper?: boolean;
}) {
  return (
    <NumberField
      fullWidth
      minValue={0}
      value={props.value}
      onChange={props.onChange}
      formatOptions={props.money ? MONEY : DECIMAL}
    >
      <Label className="text-base font-semibold">{props.label}</Label>
      {props.stepper ? (
        <NumberField.Group className="h-14 grid-cols-[3.5rem_1fr_3.5rem]">
          <NumberField.DecrementButton className="w-14 text-xl" />
          <NumberField.Input className="text-center text-xl font-bold" />
          <NumberField.IncrementButton className="w-14 text-xl" />
        </NumberField.Group>
      ) : (
        <NumberField.Group className="flex h-14">
          <NumberField.Input className="w-full px-4 text-xl font-bold" />
        </NumberField.Group>
      )}
      {props.hint && <Description className="text-sm">{props.hint}</Description>}
    </NumberField>
  );
}

export function Text(props: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <TextField fullWidth value={props.value} onChange={props.onChange}>
      <Label className="text-base font-semibold">{props.label}</Label>
      <Input className="h-12 text-base" />
    </TextField>
  );
}

export function Choice<T extends string>(props: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: [T, string][];
}) {
  return (
    <RadioGroup value={props.value} onChange={(v) => props.onChange(v as T)}>
      <Label className="text-base font-semibold">{props.label}</Label>
      {props.options.map(([value, text]) => (
        <Radio key={value} value={value}>
          <Radio.Content className="flex min-h-12 items-center gap-3 text-base">
            <Radio.Control>
              <Radio.Indicator />
            </Radio.Control>
            {text}
          </Radio.Content>
        </Radio>
      ))}
    </RadioGroup>
  );
}

/** Bloco que abre e fecha, para o que não precisa estar sempre na tela. */
export function More({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Disclosure className="border-border border-t">
      <Disclosure.Heading>
        <Disclosure.Trigger className="text-accent flex min-h-12 w-full items-center justify-between text-left text-base font-semibold">
          {title}
          <Disclosure.Indicator />
        </Disclosure.Trigger>
      </Disclosure.Heading>
      <Disclosure.Content>
        <div className="flex flex-col gap-4 pt-1 pb-3">{children}</div>
      </Disclosure.Content>
    </Disclosure>
  );
}
