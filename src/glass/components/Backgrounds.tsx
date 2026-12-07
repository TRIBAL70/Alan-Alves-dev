import { AURORA, HERO_FIELD } from "../shaders";
import { useQuality } from "../quality";
import { ShaderCanvas, type ShaderCanvasProps } from "./ShaderCanvas";

type Common = Omit<ShaderCanvasProps, "fragment">;

/**
 * FluidBackground — fumaça azul, aurora, feixes holográficos e partículas
 * em profundidade, em um único passe de shader.
 */
export function FluidBackground({
  particles,
  beams = 1,
  calmLeft = 1,
  detail,
  uniforms,
  ...rest
}: Common & { particles?: number; beams?: number; calmLeft?: number; detail?: number }) {
  const { profile } = useQuality();
  return (
    <ShaderCanvas
      fragment={HERO_FIELD}
      trackPointer
      uniforms={{
        uParticles: particles ?? profile.particles,
        uBeams: beams,
        uCalmLeft: calmLeft,
        uDetail: detail ?? profile.shaderDetail,
        ...uniforms,
      }}
      {...rest}
    />
  );
}

/** AuroraShader — faixas de aurora digital, lentas e discretas. */
export function AuroraShader(props: Common) {
  return <ShaderCanvas fragment={AURORA} {...props} />;
}
