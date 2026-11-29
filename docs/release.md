# Release checklist

- [x] 15 components selected for the initial public MIT release; Diagonal Review Drift added with owner approval on 29 November 2026 (16 total).
- [x] shadcn registry build for all 16 items.
- [x] Authenticated GitHub CLI installation of the original 15 items; Diagonal Review Drift installed from the locally built registry JSON using shadcn CLI.
- [x] React/Vite production build for the original collection and TypeScript check including the newly installed component.
- [x] Desktop Chromium render smoke tests and captured previews.
- [x] Owner approved MIT licensing for the selected component code.
- [x] Add approved MIT license and update README; publish only this repo.
- [x] Verified all 16 public raw JSON endpoints without authentication; direct URL CLI installation verified for the initial release.
- [x] Upstream directory validator passed for the initial submission; [PR #12894 submitted](https://github.com/shadcn-ui/ui/pull/12894). Awaiting review and merge.
- [x] Diagonal Review Drift mobile and reduced-motion smoke tests (see below).
- [ ] Complete a consistent mobile and reduced-motion audit across the entire collection. Earlier individual component tests do not constitute a full collection audit.

## Diagonal Review Drift verification

29 November 2026: tested the component installed from the generated registry payload in a separate React, Tailwind CSS v4, Vite and TypeScript project, inside a flex wrapper representative of the 21st.dev preview.

| Chromium viewport | Motion preference | Result |
|---|---|---|
| 674 × 421 | Default | Pass |
| 785 × 735 | Default | Pass |
| 1200 × 800 | Default | Pass |
| 390 × 640 | Default | Pass |
| 320 × 480 | Default | Pass |
| 390 × 640 | Reduced motion | Pass (static layout) |

Checks: no uncaught JavaScript errors, no horizontal document overflow, no measured card-content overflow, sample images loaded, expected photo-card orientation on wide viewports. Scroll-driven movement was observed in the default-motion cases. This is a Chromium viewport smoke test, not a physical-device or cross-browser audit.

The component requires Tailwind CSS v4 container queries and framer-motion. Demo images load from systra.tools and Instrument Serif / Figtree load from Google Fonts; these external assets are not included in the repository's MIT code license. Sample testimonials are fictional. Replace demo content and assets for production.

No change to the main product or its existing commercial license.
