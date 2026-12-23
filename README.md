# Run-IQ

Run-IQ is a local two-player quiz game in the style of the Swiss IQ board game. Two players
share one device: the reader reads a card aloud, the other player answers aloud, and the reader
judges the answer. The app is fully static, runs offline, and has a German (Swiss) interface.

This repository currently contains the **neobrutalist design system** (feature 001) with a
placeholder app screen. The game itself is specified in `specs/002-local-game/`.

## Prerequisites

- The global [Vite+](https://viteplus.dev) CLI `vp` (`curl -fsSL https://vite.plus | bash`).
  It provisions Node.js from `.node-version` and pnpm from `package.json#devEngines`.
- Docker with Compose v2 (optional, for the container images).
- Once, for the Storybook component tests: `vp exec playwright install chromium`.

## Commands

| Command             | What it does                                                                     |
| ------------------- | -------------------------------------------------------------------------------- |
| `vp install`        | Install dependencies                                                             |
| `vp dev`            | Start the app dev server                                                         |
| `vp check`          | Format check, lint (type-aware), and type check                                  |
| `vp test`           | Unit tests, audits, and every story at 320 px and 1440 px (axe, overflow, 44 px) |
| `vp build`          | Production build into `dist/` (never contains Storybook)                         |
| `vp run storybook`  | Open the design-system catalog on http://localhost:6006                          |
| `docker compose up` | Serve the app on http://localhost:8080 and Storybook on http://localhost:6006    |

## Project structure

```text
src/
  main.tsx                 app entry (placeholder screen)
  design-system/
    index.ts               public API – the only import path for app code
    tokens/                tokens.css (single source of design values), fonts, base styles
    components/            the 10 components, each with stories and a CSS module
    layout/                Screen, Stack, Cluster
    icons/                 inline SVG icons
    compositions/          11 reference screens (stories only)
    docs/                  token and contrast documentation (stories only)
    sample-data/           original German sample cards (stories only)
tests/audit/               static audits: tokens, contrast, styles, copy, boundaries
specs/                     Spec Kit specifications, plans, and tasks
```

## Design-system conventions

- **Tokens only.** Component CSS uses only the custom properties from
  `src/design-system/tokens/tokens.css`. Raw colors, sizes, blur, gradients, and glass effects
  are rejected by the audits in `tests/audit/`.
- **Neobrutalist look.** Thick black borders, hard offset shadows that collapse when pressed,
  flat colors, no blur.
- **Stories for every shared component.** Each component has stories for all its states, with
  play functions. `vp test` runs every story at 320 × 568 and 1440 × 900 and fails on axe
  violations, horizontal overflow, or tap targets smaller than 44 × 44 px.
- **Public API only.** App code imports from `src/design-system/index.ts`. Stories, docs,
  compositions, and sample data are never exported, and app code never imports Storybook.
- **German UI copy.** All user-facing text is German with Swiss spelling (never "ß"). Code,
  comments, and docs are English.
- **Accessibility.** WCAG 2.2 AA contrast, visible focus ring, full keyboard support, and no
  motion when `prefers-reduced-motion: reduce` is set.

## License

See [LICENSE](./LICENSE). The Archivo font is licensed under the SIL Open Font License
(`src/design-system/fonts/OFL.txt`).
