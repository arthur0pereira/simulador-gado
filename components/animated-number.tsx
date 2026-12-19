"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/** Conta até o novo valor. Leitores de tela recebem só o valor final. */
export function AnimatedNumber({ value, format }: { value: number; format: (v: number) => string }) {
  const current = useRef(0);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const from = current.current;
    const show = (v: number) => {
      current.current = v;
      setShown(v);
    };
    if (prefersReducedMotion() || !Number.isFinite(value) || !Number.isFinite(from)) return show(value);

    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 600));
      show(t === 1 ? value : from + (value - from) * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <>
      <span aria-hidden="true" className="tabular-nums">
        {format(shown)}
      </span>
      <span className="sr-only">{format(value)}</span>
    </>
  );
}
