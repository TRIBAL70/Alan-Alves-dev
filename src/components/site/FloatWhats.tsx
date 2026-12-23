import { WhatsAppGlyph } from "@/components/icons/glyphs";
export function FloatWhats() {
  return (
<a href="https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Vi%20seu%20site%20e%20quero%20criar%20meu%20projeto." target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp" className="float-whats group fixed bottom-5 right-5 z-50 flex items-center gap-3"><span className="glass pointer-events-none hidden rounded-xl px-3 py-2 text-xs opacity-0 transition group-hover:opacity-100 sm:block">Fale comigo agora no WhatsApp</span><span className="grid h-14 w-14 place-items-center rounded-full bg-neon-green text-background animate-pulse-glow"><WhatsAppGlyph className="h-7 w-7" /></span></a>
  );
}
