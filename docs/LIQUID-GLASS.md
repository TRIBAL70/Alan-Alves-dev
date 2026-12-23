# ALAN ALVES DEV — Liquid Glass Experience

Branch: `feat/liquid-glass-experience` · Motor visual: **ALAN GLASS ENGINE** (`src/glass/`)

## O que mudou

| Área | Implementação |
| --- | --- |
| Paleta oficial | `html[data-ag-theme="liquid"]` remapeia os tokens existentes (`--neon-purple`, `--aan-violet`, `--gradient-btn`…) para preto #020408 + azuis #0066FF/#00BFFF/#00F0FF. Nenhuma classe do site foi trocada. |
| Liquid Glass | 3 materiais (`crystal`, `frosted`, `dark`) com reflexo especular que segue o cursor, borda polida com dispersão cromática e refração real do fundo por filtro SVG (`#ag-refract`) no Chromium em ULTRA/CINEMATIC. Fallback: blur + saturação. |
| Cabeçalho | Campo WebGL próprio (fumaça azul, aurora, feixes holográficos e partículas em 3 profundidades com parallax). Partículas formam o letreiro original na entrada; depois a arte original assume com brilho de metal líquido recortado pelo próprio desenho. Frase “Não criamos apenas sites…” com iluminação progressiva. Foto original intacta (só recodificada em AVIF/WebP, ~1,3 MB → 64 KB). Ponto verde pulsante preservado. |
| Menu | Barra de vidro que vira cápsula flutuante ao rolar, indicador deslizante com mola, foco visível, menu mobile em vidro escuro com seletor de qualidade. |
| Botões | Metal líquido cromado (reflexo em movimento, ímã discreto no desktop, onda de energia no clique, estados `loading`/`success`). Aplicado aos CTAs existentes sem alterar links. |
| Portfólio | Cartões holográficos: inclinação 3D com o cursor, brilho e scanlines; no toque, iluminação por pressão (sem depender de hover). Imagens e links originais. |
| SKY IA | Base holográfica com anéis e partículas orbitais, flutuação, painel em vidro escuro e **estados reais**: Aguardando interação → Conectando… → Disponível / Erro de conexão (offline ou 15 s sem carregar). |
| Navegação | Revelação ao rolar (só abaixo da dobra), linhas de energia entre seções, spotlight nos cartões de vidro. |
| Cristal 3D | Símbolo “A” modelado por SDF e renderizado por raymarching (refração, dispersão, brilho interno). Carregado sob demanda; versão estática para ECO/STANDARD. Experimental, exposto no Lab. |
| Qualidade | ECO / STANDARD / ULTRA / CINEMATIC + AUTO. Abre em CINEMATIC (`DEFAULT_PREFERENCE` em `src/glass/quality.ts`); o visitante reduz pelo botão. No AUTO, o nível segue o aparelho e cai se o FPS cair. Preferência salva no `localStorage` (`aa-glass-quality`). Aplicada antes da primeira pintura por script inline. |
| Effects Lab | `/effects-lab` — vitrine com controles de cor, neon, velocidade, refração, transparência, partículas, reflexos, profundidade, dispersão e qualidade; restaurar padrão; exportar/copiar JSON. |

### Sobre “escutando” e “respondendo” da SKY
O chat roda num iframe do GPT Maker (outra origem). O navegador não expõe quando a IA está ouvindo ou respondendo, então esses estados **não foram simulados**. Os estilos estão prontos; basta o GPT Maker enviar eventos (`postMessage`) para ligá-los.

## Arquivos

Criados
- `src/glass/index.ts` — exportações do engine
- `src/glass/quality.ts` — controle de qualidade, detecção, monitor de FPS, script de boot
- `src/glass/webgl.ts` — executor de shader (DPR limitado, pausa fora da tela/aba oculta, liberação da GPU)
- `src/glass/shaders.ts` — GLSL originais: HERO_FIELD, AURORA, CRYSTAL
- `src/glass/interactions.ts` — tilt, ímã, ripple, spotlight, specular, reveal
- `src/glass/glass.css` — materiais, tema, motion, Sky, nav, ECO e movimento reduzido
- `src/glass/GlassEngine.tsx`, `src/glass/useGlassSite.ts`
- `src/glass/components/` — `LiquidGlass` (+ `RefractiveGlass`, `FrostedGlass`, `DarkLiquidGlass`), `LiquidMetalButton`, `Primitives` (`HolographicCard`, `NeonBorder`, `SpotlightCard`, `EnergyPulse`, `CinematicReveal`, `MagneticButton`), `ParticleLogo`, `Backgrounds` (`FluidBackground`, `AuroraShader`), `ShaderCanvas`, `CrystalLogo`, `GlassModal`, `GlassDefs`, `QualitySwitcher` (+ `QualityInline`)
- `src/glass/lab/EffectsLab.tsx`, `src/glass/lab/lab.css`, `src/routes/effects-lab.tsx`
- `public/assets/alan-retrato.avif`, `public/assets/alan-retrato.webp` (mesma foto, recodificada)
- `src/test/glass-engine.test.ts`, `docs/LIQUID-GLASS.md`

Modificados
- `src/routes/__root.tsx` — `<GlassEngine />` e script de boot no `<head>`
- `src/routes/index.tsx` — `useGlassSite()`
- `src/components/hero/Hero.tsx` — campo WebGL, partículas, frase, parallax, `<picture>`
- `src/components/hero/NeonNav.tsx` — vidro, cápsula, indicador, menu mobile
- `src/lib/vendor/sky-chat.js` — estados reais da Sky
- `src/styles/hero-v3.css` — `@source "../glass"` (gera utilitários Tailwind usados no engine)
- `src/routeTree.gen.ts` — rota `/effects-lab` (o plugin do router regenera igual)
- `public/robots.txt` — `Disallow: /effects-lab`

## Dependências
**Nenhuma adicionada.** Three.js/R3F/GSAP/Motion foram avaliados e dispensados: o WebGL puro cobre o necessário com ~30 KB minificados e sem custo de instalação. `@radix-ui/react-dialog` (já existente) é usado no `GlassModal`.

## Rodar

```sh
npm i
npm run dev          # abra a URL que o Vite mostrar · Lab em /effects-lab
npm run build && npm run preview
npm test
```

O Lab só abre em `dev` ou com `VITE_ENABLE_EFFECTS_LAB=true` no build. Na versão pública responde “Página não encontrada” e tem `noindex`.

Para desligar todo o engine: remova `<GlassEngine />`, o `<script>` de boot e o atributo `data-ag-theme` em `__root.tsx`, e `useGlassSite()` em `index.tsx`.

## Publicação

O projeto é TanStack Start com SSR (Nitro). Hoje ele está ligado ao Lovable.

**Prévia para aprovação (recomendado):** abra um Pull Request de `feat/liquid-glass-experience` → `main`. Se o site estiver num Web App Node.js da Hostinger conectado ao GitHub, a Hostinger gera uma prévia temporária para cada PR. Sem isso, use `npm run build && npm run preview` localmente.

**Hostinger (Node.js Web App, planos Business/Cloud):**
1. hPanel → Sites → Adicionar site → **Node.js Web App** → importar do GitHub `TRIBAL70/Alan-Alves-dev`, branch `main`.
2. Node 22 · comando de build: `npm run build` · variável de ambiente de build `NITRO_PRESET=node-server` (fora do Lovable o preset padrão é Cloudflare).
3. Diretório de saída `.output` · arquivo de entrada `server/index.mjs` (relativo a `.output`).
4. Deploy. Cada push na `main` publica de novo.

> Não verificado aqui: o build completo não pôde ser executado neste ambiente (instalação de pacotes bloqueada). Confirme o primeiro build na Hostinger, principalmente o caminho `.output/server/index.mjs`.

**Se o domínio aponta para o Lovable:** basta fazer o merge na `main`; o Lovable sincroniza e você publica no editor.

## Rollback
- Antes do merge: nada a fazer, a `main` não foi tocada.
- Depois do merge: `git revert -m 1 <hash-do-merge>` e push (não use `push --force`: o Lovable perde o histórico).
- Na Hostinger: Web App → Deployments → reimplantar o deploy anterior.
- Só desligar os efeitos, sem reverter: remover `<GlassEngine />` e `useGlassSite()` (ver acima).
