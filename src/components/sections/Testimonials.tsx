import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { useState } from "react";
import "./sections.css";

const ITEMS = [
  {
    quote:
      "O robô de WhatsApp agenda meus clientes sozinho. Reduzi faltas e ganhei horas por semana.",
    name: "Mariana Costa",
    role: "Clínica de Estética",
  },
  {
    quote: "Site lindo e muito rápido. Os clientes elogiam e as reservas aumentaram muito.",
    name: "Rafael Souza",
    role: "Barbearia Prime",
  },
  {
    quote:
      "A landing page converteu muito acima do esperado. Comunicação direta e entrega no prazo.",
    name: "Juliana Mendes",
    role: "Infoprodutora",
  },
];

/** Três colunas no desktop; no celular, um por vez com os botões de navegação. */
export function Testimonials() {
  const [index, setIndex] = useState(0);
  const move = (step: number) => setIndex((i) => (i + step + ITEMS.length) % ITEMS.length);
  return (
    <section id="depoimentos" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20">
      <div className="mb-10">
        <p className="flex items-center gap-3 text-xs tracking-[0.25em] text-neon-cyan">
          <span className="rounded-md border border-neon-purple px-2 py-0.5">07</span> DEPOIMENTOS
        </p>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">O que dizem os clientes</h2>
        <p className="tm-note">* Depoimentos ilustrativos.</p>
      </div>
      <div className="tm-grid" aria-live="polite">
        {ITEMS.map((item, i) => (
          <figure key={item.name} className="glass neon-border tm-card" data-current={i === index}>
            <Quote className="h-8 w-8 text-neon-cyan" aria-hidden="true" />
            <blockquote>{item.quote}</blockquote>
            <div className="tm-stars" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((n) => (
                <Star key={n} />
              ))}
            </div>
            <figcaption>
              <span className="tm-initial" aria-hidden="true">
                {item.name[0]}
              </span>
              <span>
                <strong>{item.name}</strong>
                <small>{item.role}</small>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="tm-controls">
        <button type="button" aria-label="Depoimento anterior" onClick={() => move(-1)}>
          <ChevronLeft aria-hidden="true" />
        </button>
        <span>
          {index + 1} / {ITEMS.length}
        </span>
        <button type="button" aria-label="Próximo depoimento" onClick={() => move(1)}>
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
