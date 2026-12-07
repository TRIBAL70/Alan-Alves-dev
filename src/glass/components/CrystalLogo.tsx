import { CRYSTAL } from "../shaders";
import { useQuality } from "../quality";
import { ShaderCanvas } from "./ShaderCanvas";

export interface CrystalLogoProps {
  colorA?: string;
  colorB?: string;
  intensity?: number;
  speed?: number;
  /** 0–0.12: separação cromática da refração. */
  dispersion?: number;
  /** Ignora a qualidade global (laboratório). */
  force?: boolean;
  className?: string;
  /** Imagem do símbolo original usada na versão estática. */
  staticSrc?: string;
}

/**
 * CrystalLogo (experimental) — símbolo "A" em cristal tridimensional.
 * Renderizado por raymarching em WebGL puro; em ECO/STANDARD ou sem WebGL
 * exibe a versão estática otimizada com o símbolo original.
 * Carregue sob demanda: `const CrystalLogo = lazy(() => import(...))`.
 */
export default function CrystalLogo({
  colorA = "#0066FF",
  colorB = "#00F0FF",
  intensity = 1,
  speed = 1,
  dispersion = 0.045,
  force = false,
  className = "",
  staticSrc = "/assets/a-sites-logo-3d.svg?v=20261102b",
}: CrystalLogoProps) {
  const { profile } = useQuality();
  const fallback = (
    <div className="ag-crystal-static">
      <img src={staticSrc} alt="" width={320} height={320} loading="lazy" decoding="async" />
    </div>
  );
  return (
    <div
      className={`ag-crystal ${className}`}
      role="img"
      aria-label="Símbolo Alan Alves Dev em cristal"
    >
      {force || profile.crystal3d ? (
        <ShaderCanvas
          fragment={CRYSTAL}
          colorA={colorA}
          colorB={colorB}
          intensity={intensity}
          speed={speed}
          uniforms={{ uDispersion: dispersion }}
          trackPointer
          resolutionScale={0.85}
          force={force}
          fallback={fallback}
        />
      ) : (
        fallback
      )}
    </div>
  );
}
