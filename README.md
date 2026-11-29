<div align="center">

# Systra Free UI

**Your AI can code. Now give it taste.**

16 hand-designed React and Tailwind components. Animated, copy-ready, and installable with the shadcn CLI.

[Explore Systra Tools](https://systra.tools/?utm_source=github&utm_medium=referral&utm_campaign=free_ui) · [All free components](https://systra.tools/free-components?utm_source=github&utm_medium=referral&utm_campaign=free_ui) · [MCP integration](https://systra.tools/mcp?utm_source=github&utm_medium=referral&utm_campaign=free_ui)

<img src="previews/drifting-particle-cloud-hero.gif" alt="Animated particle-cloud hero" width="720" />

</div>

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## Quick start

In a React and Tailwind TypeScript project initialized for shadcn:

```bash
npx shadcn@latest add systra-tools/systra-free-ui/fold-corner-button
```

No Systra account or API key is required. React and Tailwind are prerequisites. The CLI installs the declared motion and icon dependencies. Import the named export from your project's configured components directory.

```tsx
import { FoldCornerButton } from "@/components/fold-corner-button"

export default function Example() {
  return <FoldCornerButton>Explore the collection</FoldCornerButton>
}
```

## Preview

<table>
<tr><td><img src="previews/masked-word-rise.gif" alt="Masked word animation" width="360" /></td><td><img src="previews/fold-corner-button.gif" alt="Fold corner interaction" width="360" /></td></tr>
<tr><td><b>Masked Word Rise</b></td><td><b>Fold Corner Button</b></td></tr>
</table>

## All components

| Component | Install | Preview |
|---|---|---|
| Drifting Particle Cloud Hero | `npx shadcn@latest add systra-tools/systra-free-ui/drifting-particle-cloud-hero` | [View](previews/drifting-particle-cloud-hero.png) |
| Masked Word Rise | `npx shadcn@latest add systra-tools/systra-free-ui/masked-word-rise` | [View](previews/masked-word-rise.png) |
| Slice Rise Type | `npx shadcn@latest add systra-tools/systra-free-ui/slice-rise-type` | [View](previews/slice-rise-type.png) |
| Tracking Tighten | `npx shadcn@latest add systra-tools/systra-free-ui/tracking-tighten` | [View](previews/tracking-tighten.png) |
| Scroll Reading Focus | `npx shadcn@latest add systra-tools/systra-free-ui/scroll-reading-focus` | [View](previews/scroll-reading-focus.png) |
| Reading Progress Line | `npx shadcn@latest add systra-tools/systra-free-ui/reading-progress-line` | [View](previews/reading-progress-line.png) |
| Scroll Progress Dots | `npx shadcn@latest add systra-tools/systra-free-ui/scroll-progress-dots` | [View](previews/scroll-progress-dots.png) |
| Faq Tabbed Section | `npx shadcn@latest add systra-tools/systra-free-ui/faq-tabbed-section` | [View](previews/faq-tabbed-section.png) |
| Fold Corner Button | `npx shadcn@latest add systra-tools/systra-free-ui/fold-corner-button` | [View](previews/fold-corner-button.png) |
| Tear Off Button | `npx shadcn@latest add systra-tools/systra-free-ui/tear-off-button` | [View](previews/tear-off-button.png) |
| Pixel Dissolve Button | `npx shadcn@latest add systra-tools/systra-free-ui/pixel-dissolve-button` | [View](previews/pixel-dissolve-button.png) |
| Weight Build Headline | `npx shadcn@latest add systra-tools/systra-free-ui/weight-build-headline` | [View](previews/weight-build-headline.png) |
| Pulse Line Roadmap | `npx shadcn@latest add systra-tools/systra-free-ui/pulse-line-roadmap` | [View](previews/pulse-line-roadmap.png) |
| Dot Field Footer | `npx shadcn@latest add systra-tools/systra-free-ui/dot-field-footer` | [View](previews/dot-field-footer.png) |
| Scroll Measure Line | `npx shadcn@latest add systra-tools/systra-free-ui/scroll-measure-line` | [View](previews/scroll-measure-line.png) |
| Diagonal Review Drift | `npx shadcn@latest add systra-tools/systra-free-ui/diagonal-review-drift` | [View](previews/diagonal-review-drift.png) · [Live demo](https://21st.dev/@systra-tools/components/diagonal-review-drift) |

## About Systra Tools

This is a small, independent selection of the full Systra Tools library. Find more free sections and animations on our website, or connect the MCP server to your AI editor.

## Compatibility

Tested with React, Tailwind CSS v4, Vite and TypeScript in a separate project, installed directly through the shadcn CLI. The original 15 components rendered in desktop Chromium without uncaught JavaScript errors. Font utilities use Tailwind defaults. Typography can be customized in your project. Diagonal Review Drift requires Tailwind CSS v4 container queries and uses remote sample images from systra.tools and Google Fonts (Instrument Serif and Figtree) by default. Replace the sample review data and image URLs with your own content for production. Remote assets and third-party fonts are not included in this repository’s MIT code license. The sample testimonials are fictional. The section includes a static reduced-motion layout. See the [release checklist and test results](docs/release.md#diagonal-review-drift-verification).

## License

The 16 components and associated code in this repository are released under the [MIT License](LICENSE). The Systra Tools brand and the rest of the Systra Tools library are not licensed under MIT by this release.
