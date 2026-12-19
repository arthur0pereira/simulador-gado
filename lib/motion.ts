import { flushSync } from "react-dom";

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Aplica a mudança de tela animando a saída do conteúdo antigo e a entrada do novo. */
export function changeScreen(direction: "forward" | "back", update: () => void) {
  if (!("startViewTransition" in document) || prefersReducedMotion()) return update();
  document.documentElement.dataset.direction = direction;
  document.startViewTransition(() => flushSync(update));
}
