import * as Dialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";

/** Modal de vidro líquido (Radix Dialog: foco preso, Esc e leitor de tela). */
export function GlassModal({
  open,
  onOpenChange,
  title,
  description,
  className = "",
  children,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/55 backdrop-blur-sm" />
        <Dialog.Content
          className={`ag-glass ag-glass--dark fixed left-1/2 top-1/2 z-[81] w-[min(92vw,520px)] -translate-x-1/2 -translate-y-1/2 rounded-3xl p-6 text-[#e6f8ff] outline-none ${className}`}
          style={{ position: "fixed", animation: "ag-panel-in .45s var(--ag-ease-spring)" }}
        >
          <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
          {description && (
            <Dialog.Description className="mt-1 text-sm text-[#a5efff]/75">
              {description}
            </Dialog.Description>
          )}
          <div className="mt-4">{children}</div>
          <Dialog.Close
            className="absolute right-4 top-4 grid size-11 place-items-center rounded-full text-xl text-[#a5efff] hover:bg-white/10"
            aria-label="Fechar"
          >
            ×
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
