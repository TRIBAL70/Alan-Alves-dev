declare module "@/lib/vendor/sky-chat.js" {
  export function mountSkyChat(root: HTMLElement, opts?: { tall?: boolean }): () => void;
  export function mountFloatingSky(): void;
}
