import { useEffect, useRef, useState } from "react";
import { QUALITY_LABELS, useQuality, type QualityPreference } from "../quality";

const HINTS: Record<QualityPreference, string> = {
  auto: "ajusta ao aparelho",
  eco: "economiza bateria",
  standard: "leve",
  ultra: "refração + 3D",
  cinematic: "máximo",
};

/** Versão em linha (menu do celular): botões segmentados. */
export function QualityInline() {
  const { preference, setPreference } = useQuality();
  const opts: QualityPreference[] = ["auto", "eco", "standard", "ultra", "cinematic"];
  return (
    <div className="ag-quality-inline" role="radiogroup" aria-label="Qualidade gráfica">
      <span>Efeitos</span>
      {opts.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={preference === o}
          onClick={() => setPreference(o)}
        >
          {QUALITY_LABELS[o]}
        </button>
      ))}
    </div>
  );
}

/** Controle manual de qualidade gráfica (preferência salva no aparelho). */
export function QualitySwitcher() {
  const { preference, level, setPreference } = useQuality();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (
        e instanceof KeyboardEvent ? e.key === "Escape" : !root.current?.contains(e.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  const opts: QualityPreference[] = ["auto", "eco", "standard", "ultra", "cinematic"];
  return (
    <div ref={root} className="ag-quality ag-glass ag-glass--dark">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Qualidade gráfica: ${QUALITY_LABELS[level]}`}
        onClick={() => setOpen((v) => !v)}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m12 14 4-4" />
          <path d="M3.34 19a10 10 0 1 1 17.32 0" />
        </svg>
        <span className="ag-quality-label">
          {QUALITY_LABELS[level].toUpperCase()}
          {preference === "auto" ? " · AUTO" : ""}
        </span>
      </button>
      {open && (
        <div
          className="ag-quality-menu ag-glass ag-glass--frosted"
          role="menu"
          aria-label="Qualidade gráfica"
        >
          {opts.map((o) => (
            <button
              key={o}
              type="button"
              role="menuitemradio"
              aria-checked={preference === o}
              onClick={() => {
                setPreference(o);
                setOpen(false);
              }}
            >
              <span>{QUALITY_LABELS[o]}</span>
              <small>{HINTS[o]}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
