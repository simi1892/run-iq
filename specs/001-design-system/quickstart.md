# Quickstart: Validate the Run-IQ Design System

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

This guide proves that the feature works end to end. It covers running checks and opening
artifacts only; it contains no implementation code.

## Prerequisites

- Global `vp` CLI installed (`curl -fsSL https://vite.plus | bash`). It provisions Node.js
  `26.15.1` from `.node-version` and pnpm `12.30.1` from `package.json#packageManager`.
- Docker with Compose v2.
- One-time browser install for component tests: `vp exec playwright install chromium`.

## 1. Install

```bash
vp install --frozen-lockfile
```

**Expected**: installs without peer-dependency errors. `vp toolchain` shows Vite+ `1.11.1`,
Vite core `8.4.4001`, and Vitest `5.1.2`. `pnpm why vite` resolves only to
`@voidzero-dev/vite-plus-core@8.4.4001`.

## 2. Static checks

```bash
vp check
```

**Expected**: formatting, lint (including the restricted `storybook` imports rule), and type
checks all pass with zero errors.

## 3. Tests (unit, audits, component, and accessibility)

```bash
vp test
```

**Expected**: all projects pass.

- `unit`: `segmentQuestion` rules and the audits described in
  [research.md R7](./research.md#r7-component-testing-and-accessibility-checks):
  - contrast pairs;
  - no blur, gradients, or glass effects;
  - token-only CSS;
  - no "ß";
  - no Storybook imports in app code;
  - reduced-motion overrides.
- `storybook-mobile` (320 × 568) and `storybook-desktop` (1440 × 900): every story renders, its
  play function passes, and axe reports **0** violations. There is no horizontal overflow, and
  every interactive element is at least 44 × 44 px.

## 4. Explore the catalog

```bash
vp run storybook
```

Open http://localhost:6006 and verify:

| Check | Where | Expected |
|-------|-------|----------|
| Tokens documented | "Grundlagen/Tokens" | Every token with value, usage, and contrast ratio per approved pair |
| All 10 components | "Komponenten/*" | Stories for every state listed in [data-model.md](./data-model.md#other-component-states) and the QuizCard views |
| Fairness | QuizCard "Frage" and "Gedächtnis – Stichwort" | Options, solution, hint, and fun fact text are not present in the DOM (devtools search) |
| Keyboard-only | any interactive story | Tab, Shift+Tab, Enter, Space, the arrow keys (difficulty), and Escape (dialog) work; the focus ring is visible |
| Pressed effect | Button stories | The button sinks into its shadow when pressed |
| Reduced motion | OS setting or devtools emulation | No transitions |
| Reference screens | "Bildschirme/*" | 11 compositions (setup, pass device, quiz question, quiz with options, solution and judge, memory cue, memory with hint, round transition, end win, end draw, quit dialog) using only design-system components |
| Responsive | viewport toolbar 320 px → 1440 px | No horizontal scroll; content capped at a comfortable width on desktop |
| German copy | all stories | No English UI text, no "ß" |

## 5. Production build excludes Storybook

```bash
vp build
grep -rEil "storybook|\.stories" dist || echo "OK: no Storybook in dist"
```

**Expected**: the build succeeds and the command prints `OK: no Storybook in dist`.

## 6. Docker

```bash
docker compose build
docker compose up
```

**Expected**:

- Both images build. The `build-app` stage fails if `dist/` contains Storybook content.
- http://localhost:8080 shows the Run-IQ placeholder screen in the neobrutalist style, with
  fonts loading while the network is offline in devtools.
- http://localhost:6006 serves the static Storybook catalog.
- `docker compose config` shows pinned image tags only, with no `latest`.

## Done

The feature is done when steps 2, 3, 5, and 6 pass (constitution quality gates) and the
step 4 checklist is confirmed. That includes a developer assembling a screen from the catalog in
under 30 minutes (SC-009).
