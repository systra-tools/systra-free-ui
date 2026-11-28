# Systra Free UI

Hand-designed React and Tailwind components for developers and AI coding tools.

**Private release candidate.** Not yet released. License terms and the final selection must be approved before any public release. This repository contains only a manually selected subset of components marked free in the Systra Tools source catalog at the time of preparation. The original product repository and premium code are not included.

## Installation (after release)

Initialize shadcn in a React + Tailwind TypeScript project, then run:

```sh
npx shadcn@latest add systra-tools/systra-free-ui/masked-word-rise
````

Import the generated component from your project's components directory. Some components use `font-display`, `font-body` or `font-mono`; define the corresponding typography utilities in your theme, or replace them with your preferred font classes. React and Tailwind are prerequisites; the registry declares motion/icon dependencies.

## Explore the full library

- [Free components](https://systra.tools/free-components?utm_source=github&utm_medium=referral&utm_campaign=free_ui)
- [MCP for Claude, Cursor and Lovable](https://systra.tools/mcp?utm_source=github&utm_medium=referral&utm_campaign=free_ui)

## Release checklist

- Review component and asset ownership; approve an explicit distribution license (not automatically MIT).
- Test actual CLI installation in a fresh Tailwind/React project and visually review each component.
- Freeze this curated free subset; never sync a full catalog or export premium files.
- Only then make public, verify anonymous CLI installation and submit to the shadcn Registry Directory if appropriate.
