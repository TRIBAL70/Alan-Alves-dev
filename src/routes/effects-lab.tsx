import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

/**
 * ALAN EFFECTS LAB — página interna de desenvolvimento.
 * Só fica acessível em `npm run dev` ou quando o build define
 * VITE_ENABLE_EFFECTS_LAB=true. Na versão pública responde como não encontrada
 * e nunca é indexada.
 */
const LAB_ENABLED = import.meta.env.DEV || import.meta.env["VITE_ENABLE_EFFECTS_LAB"] === "true";
const EffectsLab = lazy(() => import("@/glass/lab/EffectsLab"));

export const Route = createFileRoute("/effects-lab")({
  head: () => ({
    meta: [
      { title: LAB_ENABLED ? "ALAN EFFECTS LAB" : "Página não encontrada" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: LabPage,
});

function LabPage() {
  if (!LAB_ENABLED) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 text-center">
        <div>
          <h1 className="text-xl font-semibold">Página não encontrada</h1>
          <Link to="/" className="mt-4 inline-block underline">
            Voltar ao início
          </Link>
        </div>
      </div>
    );
  }
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#020408" }} />}>
      <EffectsLab />
    </Suspense>
  );
}
