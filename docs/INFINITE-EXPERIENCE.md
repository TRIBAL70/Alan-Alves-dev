# Infinite Digital Experience

## Onde está cada coisa

| Recurso | Arquivo |
| --- | --- |
| Digital Portal e camadas animadas | `src/components/hero/DigitalPortal.tsx`, `src/components/effects/PortalCanvas.tsx` |
| Infinite Energy Flow | `src/components/motion/InfiniteEnergyFlow.tsx`, geometria em `flow-path.ts` |
| Alan Neon Glass Icons | `src/components/icons/` |
| Botões premium | `src/glass/components/PremiumButton.tsx` |
| Portfólio | `src/components/portfolio/`; dados em `projects.ts` |
| Processo e depoimentos | `src/components/sections/` |
| Transições e progresso de leitura | `src/components/motion/` |
| Modo AUTO (medição de FPS) | `src/glass/components/AdaptiveEffects.tsx` |

Demonstrações e parâmetros: `/effects-lab`, com `npm run dev` ou `VITE_ENABLE_EFFECTS_LAB=true` no build.

## Decisões

- **Arte aprovada:** `alan-digital-portal.png` não foi alterada (a CI confere o SHA-256). Os `.avif` são a mesma arte recodificada; o PNG segue como alternativa. No `-m.avif` (celular), a metade esquerda está preta porque o recorte mobile nunca a mostra.
- **Nenhuma dependência nova.** Canvas 2D, SVG, CSS e View Transitions cobrem os efeitos. GSAP, Three.js e Lenis aumentariam o JavaScript sem necessidade aqui.
- **Nenhum código de terceiros copiado.** Os glifos vêm do `lucide-react` (ISC), que já era dependência.
- **Cascata:** `hero-v3.css` não pode reemitir utilitários de `site.css`; veja `@source not inline(...)`.

## Adicionar um projeto

Inclua um item em `projects.ts` com `id`, `name`, `category` (em maiúsculas, igual a um filtro), `accent`, `deep`, `details`, `preview` e `image`. Sem `image`, o cartão mostra uma maquete neutra.
