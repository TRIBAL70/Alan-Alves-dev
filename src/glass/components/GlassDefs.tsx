/**
 * Filtros SVG compartilhados. #ag-refract desloca o fundo com ruído suave
 * e separa levemente os canais (dispersão cromática) — usado em
 * backdrop-filter nos navegadores Chromium, nas qualidades ULTRA/CINEMATIC.
 */
export function GlassDefs({
  scale = 22,
  frequency = 0.008,
}: {
  scale?: number;
  frequency?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
    >
      <defs>
        <filter
          id="ag-refract"
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency={`${frequency} ${frequency * 1.6}`}
            numOctaves={2}
            seed={7}
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="soft"
            scale={scale}
            xChannelSelector="R"
            yChannelSelector="G"
            result="r"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="soft"
            scale={scale * 0.82}
            xChannelSelector="R"
            yChannelSelector="G"
            result="g"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="soft"
            scale={scale * 0.64}
            xChannelSelector="R"
            yChannelSelector="G"
            result="b"
          />
          <feColorMatrix
            in="r"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="rr"
          />
          <feColorMatrix
            in="g"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="gg"
          />
          <feColorMatrix
            in="b"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="bb"
          />
          <feBlend in="rr" in2="gg" mode="screen" result="rg" />
          <feBlend in="rg" in2="bb" mode="screen" />
        </filter>
        {/* Leva o violeta para o azul da marca; ciano, preto e branco quase não mudam. */}
        <filter id="ag-blue" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values=".3 .35 0 0 0  .25 .85 0 0 0  0 0 1 0 0  0 0 0 1 0" />
        </filter>
      </defs>
    </svg>
  );
}
