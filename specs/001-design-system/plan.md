# Implementation Plan: Run-IQ Neobrutalist Design System

**Branch**: `001-design-system` (spec directory; work on `main`) | **Date**: 2026-12-22 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-design-system/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

Build a neobrutalist design system for Run-IQ: design tokens plus 10 components (button, quiz
card, answer option, score board, turn banner, Correct/Wrong controls, pass-the-device screen,
difficulty selector, dialog, name input), minimal layout helpers, and icons. All of it is
documented in Storybook with a story per state and 11 reference game-screen compositions. It
contains no game logic.

Technical approach:

- **Toolchain**: the project is set up from scratch with Vite+ (`vp`), React 19, and strict
  TypeScript 7.
- **Styling**: plain CSS custom properties in a single `tokens.css`, with CSS Modules per
  component.
- **Accessibility**: native accessible elements (`button`, radio `fieldset`, `dialog`, `input`).
- **Fonts**: self-hosted Archivo variable font, so everything works offline.
- **Tests**: Storybook 11 (react-vite) stories double as browser component tests through
  `@storybook/addon-vitest` with axe checks, run by `vp test`. Static audit tests enforce the
  token, contrast, German-copy, and production-exclusion rules.
- **Docker**: one multi-stage Dockerfile with pinned images produces two static nginx images,
  `app` and `storybook`, started by `docker compose up`.

## Technical Context

**Language/Version**: TypeScript 7.1.2 (strict), React 19.3.1, Node.js 26.15.1 LTS (tooling only)

**Primary Dependencies**:

- Runtime: `react`, `react-dom`.
- Dev:
  - `vite-plus@1.11.1` (Vite core 8.4.4001, Vitest 5.1.2);
  - `@vitejs/plugin-react@6.3.1`;
  - Storybook `11.0.8` (`storybook`, `@storybook/react-vite`, `@storybook/addon-docs`,
    `@storybook/addon-a11y`, `@storybook/addon-vitest`);
  - `@vitest/browser-playwright@5.1.2` and `playwright@1.66.1`;
  - `typescript@7.1.2`, `@types/react@19.3.4`, `@types/react-dom@19.3.0`,
    `@types/node@26.6.12`.

  All versions are pinned exactly; see [research.md R1–R4](./research.md).

**Storage**: N/A (no persistence in this feature)

**Testing**: `vp test` runs three Vitest projects: `unit` (Node: helpers and audits),
`storybook-mobile` (320 × 568), and `storybook-desktop` (1440 × 900). The two Storybook projects
run in Chromium browser mode and include play functions plus axe checks
(`parameters.a11y.test = 'error'`).

**Target Platform**: current mobile Safari, Chrome, Firefox, and Edge. Mobile-first from 320 px
up to 1440 px or wider. Served as static files (nginx) and works offline after load.

**Project Type**: single-project web frontend (component library inside the app repository)

**Performance Goals**:

- Press feedback within one frame (no JavaScript in the press effect; CSS `:active` only).
- Font payload at most 2 woff2 files (about 100 KB total, subset latin and latin-ext).
- The design-system CSS is small enough to inline-load without a perceptible delay on a
  mid-range phone.

**Constraints**:

- WCAG 2.2 AA, tap targets of at least 44 px, keyboard-operable, reduced motion respected.
- Token-only styling.
- German Swiss copy (no "ß").
- No network at runtime.
- Storybook must never reach `dist/` or the app image.
- No game logic.

**Scale/Scope**: 10 components, 3 layout helpers, 1 icon set, about 60–80 stories, 11 reference
screens, 1 placeholder app screen.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle / Constraint | How this plan complies | Status |
|---|------------------------|------------------------|--------|
| I | Local-first 1v1 MVP; German Swiss UI, English code | No network calls; fonts and icons are bundled; Storybook telemetry is disabled; all copy is German; a `ß` audit test; code and docs in English | ✅ Pass |
| II | Fair play and hidden information | QuizCard props are a discriminated union, so hidden data is never passed (contracts/components.md); play tests assert absence from the DOM; PassDeviceScreen accepts no card content | ✅ Pass |
| III | Game rules invariant | No rule or scoring logic. Components only display caller-provided values (`+4/+2/−2`, IQ, winner) | ✅ Pass (N/A by design) |
| IV | Content integrity and privacy | Stories use only original sample cards written for this repo; no Swiss IQ content; `segmentQuestion` stays safe on invalid content | ✅ Pass |
| V | Pure, serializable engine | No engine in this feature. Display-data shapes are plain serializable values that a future engine can feed | ✅ Pass (N/A) |
| VI | Test-first engine | No engine code. Component behavior is tested through play functions, and `segmentQuestion` tests are written before its implementation | ✅ Pass (N/A) |
| VII | Neobrutalist, accessible design; stories for every shared component | Tokens defined once (contracts/tokens.md); hard shadows with a no-blur audit; press-down effect; red/blue/yellow card with difficulty text; AA contrast audit and axe; focus ring; reduced motion; 44 px targets; every component has stories for all states | ✅ Pass |
| VIII | Simplicity and scope discipline | Native elements instead of UI libraries; no icon or font dependency; layout helpers limited to 3; app entry is a placeholder only; no multiplayer or video code | ✅ Pass |
| T1 | Vite+ is the only toolchain (Storybook is the dev-only exception) | `vp dev/check/test/build` only; Storybook runs via `vp run storybook` / `build-storybook`; Storybook tests run inside `vp test` | ✅ Pass |
| T2 | Storybook must not ship | Lint restricted imports, an audit test, and a `dist/` grep that fails the Docker build ([research.md R12](./research.md#r12-keeping-storybook-out-of-production)) | ✅ Pass |
| T3 | Strict TypeScript, React, minimal and justified dependencies | `strict: true` plus `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`; each dependency is justified below | ✅ Pass |
| T4 | Docker: multi-stage, pinned, Vite+ guide, `docker compose up` | `vite-plus:1.11.1` build stages, `nginx:1.30.9-alpine3.24` runtime, `app` and `storybook` services ([research.md R11](./research.md#r11-docker-and-docker-compose)) | ✅ Pass |
| Q | Quality gates | Definition of done: `vp check`, `vp test`, `vp build`, `docker compose build`; stories for every shared component | ✅ Pass |

**Dependency justification** (constitution T3):

| Dependency | Kind | Why it's needed | Why the existing code or platform isn't enough |
|------------|------|-----------------|------------------------------------------------|
| `react`, `react-dom` | runtime | UI framework mandated by the constitution | n/a |
| `vite-plus` | dev | Mandated toolchain | n/a |
| `@vitejs/plugin-react` | dev | React Fast Refresh in `vp dev` and Storybook | Vite core has no React refresh |
| `storybook`, `@storybook/react-vite`, `@storybook/addon-docs` | dev | Approved catalog (constitution v1.1.0) | n/a |
| `@storybook/addon-a11y` | dev | axe-based WCAG checks per story (SC-003) | Manual checks don't scale to about 80 stories |
| `@storybook/addon-vitest` | dev | Runs stories as tests inside `vp test` | Without it, stories and tests would be duplicated |
| `@vitest/browser-playwright`, `playwright` | dev | Real-browser focus, keyboard, and `<dialog>` testing | jsdom can't verify focus trapping or the layout checks (overflow, 44 px) |
| `typescript`, `@types/*` | dev | Strict type checking, plus Node types for the audit tests | n/a |

## Project Structure

### Documentation (this feature)

```text
specs/001-design-system/
├── plan.md              # This file
├── research.md          # Phase 0: versions, compatibility, decisions
├── data-model.md        # Phase 1: display-data shapes and component states
├── quickstart.md        # Phase 1: validation guide
├── contracts/
│   ├── components.md    # Public component API and behavior guarantees
│   └── tokens.md        # Design-token catalog and audit rules
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 (/speckit.tasks; not created here)
```

### Source Code (repository root)

```text
.node-version                     # 26.15.1
package.json                      # exact pins, packageManager pnpm@12.30.1, scripts
pnpm-workspace.yaml               # overrides: vite@* → vite-plus-core@8.4.4001, vitest@* → 5.1.2
pnpm-lock.yaml
tsconfig.json                     # strict
vite.config.ts                    # vite-plus defineConfig: react plugin, lint/fmt, test.projects
index.html                        # lang="de-CH"
Dockerfile                        # deps → build-app / build-storybook → app / storybook (nginx)
compose.yaml                      # services: app (8080), storybook (6006)
.dockerignore

.storybook/
├── main.ts                       # framework @storybook/react-vite, addons docs/a11y/vitest, telemetry off
├── preview.tsx                   # imports fonts/tokens/base CSS, a11y.test='error', lang de-CH, viewports
└── vitest.setup.ts               # project annotations + global afterEach (no overflow, ≥44px targets)

src/
├── main.tsx                      # placeholder app screen (no game flow)
└── design-system/
    ├── index.ts                  # public exports only (no stories/docs)
    ├── tokens/
    │   ├── tokens.css            # single source of all design values
    │   ├── base.css              # reset, element defaults, :focus-visible
    │   └── fonts.css             # @font-face for Archivo
    ├── fonts/
    │   ├── archivo-latin-wght-normal.woff2
    │   ├── archivo-latin-ext-wght-normal.woff2
    │   └── OFL.txt
    ├── icons/Icon.tsx
    ├── layout/{Screen,Stack,Cluster}/            # *.tsx, *.module.css, *.stories.tsx
    ├── components/
    │   ├── Button/                                # Button.tsx, Button.module.css, Button.stories.tsx
    │   ├── QuizCard/                              # + segmentQuestion.ts, segmentQuestion.test.ts
    │   ├── AnswerOption/
    │   ├── ScoreBoard/
    │   ├── TurnBanner/
    │   ├── JudgeControls/
    │   ├── PassDeviceScreen/
    │   ├── DifficultySelector/
    │   ├── Dialog/
    │   └── NameInput/
    ├── docs/                                      # story-only helpers (TokenTable, ContrastTable) + Tokens.stories.tsx
    ├── compositions/                              # 11 reference screens as *.stories.tsx (static sample data)
    └── sample-data/sampleCards.ts                 # original German sample content for stories only

tests/
└── audit/
    ├── tokens.audit.test.ts       # contrast pairs, no blur/spread, radius ≤ 6px, reduced-motion zeroes
    ├── styles.audit.test.ts       # no literal colors/lengths outside tokens.css; no gradients/backdrop-filter
    ├── copy.audit.test.ts         # no "ß" in src/
    └── boundaries.audit.test.ts   # no storybook imports outside stories/.storybook; index.ts exports no stories
```

**Structure decision**: a single project. The design system lives in `src/design-system/` with
one folder per component, keeping implementation, CSS Module, and stories together, as the
constitution's "every shared UI component has stories" rule expects. The audit tests live in
`tests/audit/` because they inspect the source tree rather than one component. Storybook
configuration lives in `.storybook/`. Story-only material (`docs/`, `compositions/`,
`sample-data/`) is never exported from `index.ts`.

## Phase 0: Research (complete)

All Technical Context items are resolved; no `NEEDS CLARIFICATION` remains. See
[research.md](./research.md):

- R1: Vite+, Node, and pnpm versions.
- R2: Storybook 11.0.8 compatibility with Vite+ 1.11.1.
- R3: pnpm overrides.
- R4: React, TypeScript, and plugin versions.
- R5: CSS approach.
- R6: Fonts.
- R7: Testing and accessibility.
- R8: Native primitives.
- R9: Icons.
- R10: Palette and contrast.
- R11: Docker.
- R12: Production exclusion.
- R13: Placeholder app.

## Phase 1: Design and Contracts (complete)

- [data-model.md](./data-model.md): display-data shapes, the QuizCard view state machine,
  `segmentQuestion` rules, the component state inventory, and token groups.
- [contracts/components.md](./contracts/components.md): the public TypeScript API and the
  behavior guarantees of every exported component.
- [contracts/tokens.md](./contracts/tokens.md): the token catalog with values, approved
  contrast pairs, and audit rules.
- [quickstart.md](./quickstart.md): install, check, test, catalog walkthrough, the
  production-exclusion check, and Docker.

### Implementation notes for `/speckit.tasks`

- **Configuration order**:
  1. Scaffold with `vp create` (React + TypeScript), or migrate manually.
  2. Pin all versions and add the pnpm overrides.
  3. Configure Storybook **manually**. `storybook init` may not detect Vite+, as noted in
     research R2.
  4. Add the `storybookTest` plugin projects to `vite.config.ts`, importing the Playwright
     provider from `vite-plus/test/browser-playwright`.
- **Write first**: the `segmentQuestion` tests and the audit tests, before the code they cover.
- **Build order** follows the spec priorities:
  1. Tokens, fonts, base, Icon, Button (US1).
  2. QuizCard and AnswerOption (US2).
  3. ScoreBoard, TurnBanner, JudgeControls (US3).
  4. PassDeviceScreen, DifficultySelector, Dialog, NameInput (US4).
  5. Layout helpers and the 11 compositions (US5).
  6. Docker and Compose.
- **Copy**: every story uses German sample text. Sample cards are original content written for
  this repo, never Swiss IQ cards.

## Constitution Check: post-design re-evaluation

The design artifacts were reviewed against every gate above.

- The props contracts enforce fairness at the type level.
- The tokens contract encodes the no-blur, no-gradient, AA contrast, and reduced-motion rules as
  audits.
- The Docker design keeps Storybook out of the app image.
- No new dependencies were added beyond the justified list.

**Result: ✅ all gates pass; no violations.**

## Complexity Tracking

No constitution violations to justify. Storybook is used under the approved development-only
exception (constitution v1.1.0), not as a deviation.
