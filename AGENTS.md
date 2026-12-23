<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Site is a 1:1 copy of the user's original portfolio: markup in src/components/site keeps the original Tailwind class names and is styled by the original compiled CSS in public/assets (site.css, sky.css, portfolio-neon.css), not src/styles.css — keeps visuals identical to the source site.
- Exceptions to the 1:1 markup: hero (src/components/hero), portfolio (src/components/portfolio, data in projects.ts), process and testimonials (src/components/sections), icons (src/components/icons) and the scroll energy line (src/components/motion) are React components with their own CSS. See docs/INFINITE-EXPERIENCE.md.
- src/styles/hero-v3.css must not re-emit utilities that already exist in public/assets/site.css (it loads later and would beat the responsive variants). Keep the `@source not inline(...)` list in sync.
- public/assets/alan-digital-portal.png is the approved artwork: never edit or replace it. The .avif files are re-encodes of it.
- The original vanilla script (Sky chat) lives in src/lib/vendor and is imported only inside useEffect — it touches the DOM and must not run during SSR.
- The lower Sky chat banner uses a separate title and an intrinsic-aspect image inside the scrollable chat, so artwork cannot overlay or reduce the embedded composer's viewport.
