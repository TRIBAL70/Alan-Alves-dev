import { flushSync } from "react-dom";
import "./quantum-transition.css";

type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

/**
 * Quantum Transition: aplica uma mudança de estado do React dentro de uma View
 * Transition. Sem suporte, em Eco ou com movimento reduzido, a troca é imediata.
 */
export function quantumTransition(update: () => void): void {
  const doc = document as TransitionDocument;
  const { agQuality, agMotion } = document.documentElement.dataset;
  if (!doc.startViewTransition || agQuality === "eco" || agMotion === "reduced") {
    update();
    return;
  }
  doc.startViewTransition(() => flushSync(update)).finished.catch(() => {});
}
