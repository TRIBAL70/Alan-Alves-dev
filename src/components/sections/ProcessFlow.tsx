import { NeonGlassIcon } from "@/components/icons/NeonGlassIcon";
import type { NeonIconName } from "@/components/icons/glyphs";
import "./sections.css";

const STEPS: Array<{ title: string; text: string; icon: NeonIconName }> = [
  {
    title: "Descoberta",
    text: "Entendo seu negócio, público e objetivos.",
    icon: "descoberta",
  },
  { title: "Planejamento", text: "Estrutura, fluxos e escopo definidos.", icon: "planejamento" },
  { title: "Design", text: "Interface moderna e focada em conversão.", icon: "criacao" },
  { title: "Desenvolvimento", text: "Código limpo, rápido e escalável.", icon: "desenvolvimento" },
  { title: "Testes", text: "Validação completa.", icon: "testes" },
  { title: "Entrega", text: "Lançamento do projeto.", icon: "entrega" },
];

/** Linha do processo criativo. A Infinite Energy Flow passa pelos ícones e acende cada etapa. */
export function ProcessFlow() {
  return (
    <section id="processo" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20">
      <div className="mb-10">
        <p className="flex items-center gap-3 text-xs tracking-[0.25em] text-neon-cyan">
          <span className="rounded-md border border-neon-purple px-2 py-0.5">06</span> PROCESSO
        </p>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Como desenvolvo seu projeto</h2>
      </div>
      <ol className="pf-line">
        {STEPS.map((step, i) => (
          <li key={step.title} className="pf-step">
            <NeonGlassIcon name={step.icon} size={56} />
            <div>
              <p className="pf-number">{String(i + 1).padStart(2, "0")}</p>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
