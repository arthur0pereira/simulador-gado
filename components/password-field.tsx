"use client";

import { Button, Description, FieldError, InputGroup, Label, TextField } from "@heroui/react";
import { useState } from "react";
import { PASSWORD_HINT } from "@/lib/auth-rules";

/* olho aberto para mostrar a senha; riscado para ocultar */
function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted size-5" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M4 4l16 16" />}
    </svg>
  );
}

/** `isNew` é uma senha sendo criada: mostra as regras e pede ao navegador para sugerir uma. */
export function PasswordField({
  name,
  label,
  isNew,
  hint = isNew,
  isDisabled,
  validate,
}: {
  name: string;
  label: string;
  isNew: boolean;
  hint?: boolean;
  isDisabled: boolean;
  validate?: (value: string) => string | true;
}) {
  const [shown, setShown] = useState(false);

  return (
    <TextField isRequired isDisabled={isDisabled} name={name} type={shown ? "text" : "password"} validate={validate}>
      <Label>{label}</Label>
      <InputGroup fullWidth className="h-12">
        <InputGroup.Input autoComplete={isNew ? "new-password" : "current-password"} className="text-base" />
        <InputGroup.Suffix className="border-0 pr-1">
          <Button
            isIconOnly
            isDisabled={isDisabled}
            variant="ghost"
            aria-label={shown ? "Ocultar senha" : "Mostrar senha"}
            onPress={() => setShown((value) => !value)}
          >
            <EyeIcon off={shown} />
          </Button>
        </InputGroup.Suffix>
      </InputGroup>
      {hint && <Description>{PASSWORD_HINT}</Description>}
      <FieldError />
    </TextField>
  );
}
