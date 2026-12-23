---

description: "Task list for the Run-IQ neobrutalist design system"
---

# Tasks: Run-IQ Neobrutalist Design System

**Input**: Design documents from `/specs/001-design-system/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/components.md](./contracts/components.md),
[contracts/tokens.md](./contracts/tokens.md), [quickstart.md](./quickstart.md)

**Tests**: requested (user: "tests before implementation"; constitution Principle VI and
quality gates). For components, the **stories with play functions are the tests**: they run in
`vp test` through `@storybook/addon-vitest`, with axe checks and the global overflow and 44 px
checks. Write each story file first, confirm `vp test` fails because the component is missing or
incomplete, then implement.

**Organization**: phases follow the spec's user stories (US1–US5). Every phase ends with a
**Run** line: commands that produce something you can open or execute.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on incomplete tasks)
- **[Story]**: user story label (US1–US5); none for Setup, Foundational, and Polish
- Paths are relative to the repository root (single project, see plan.md)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: an empty repository becomes a Vite+ React + TypeScript project with exact version
pins and a Docker app service.

- [X] T001 Create `.node-version` containing `26.15.1` in .node-version
- [X] T002 Create package.json in package.json:
  - `"private": true`, `"type": "module"`, `"packageManager": "pnpm@12.30.1"`.
  - Exact pins (no `^`/`~`):
    - dependencies: `react@19.3.1`, `react-dom@19.3.1`;
    - devDependencies: `vite-plus@1.11.1`, `@vitejs/plugin-react@6.3.1`, `typescript@7.1.2`,
      `@types/react@19.3.4`, `@types/react-dom@19.3.0`, `@types/node@26.6.12`.
  - Scripts: `dev: vp dev`, `build: vp build`, `check: vp check`, `test: vp test`.
- [X] T003 [P] Create pnpm-workspace.yaml with `overrides: { "vite@*": "npm:@voidzero-dev/vite-plus-core@8.4.4001", "vitest@*": "5.1.2" }` in pnpm-workspace.yaml (research R3)
- [X] T004 [P] Create tsconfig.json with `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, `jsx: "react-jsx"`, `moduleResolution: "bundler"`, `types: ["vite-plus/client"]`, and include `src`, `tests`, `.storybook` in tsconfig.json
- [X] T005 Create vite.config.ts in vite.config.ts:
  - `defineConfig` from `vite-plus` and the React plugin.
  - `lint` with `typeAware: true` and `typeCheck: true`.
  - Rule `no-restricted-imports` forbidding `storybook` and `@storybook/*`, with an override
    allowing them in `**/*.stories.tsx` and `.storybook/**`.
  - Default `fmt`.
  - `test.projects` with one project, `unit` (environment `node`, include
    `src/**/*.test.ts` and `tests/**/*.test.ts`).
- [X] T006 [P] Create index.html in index.html: `<html lang="de-CH">`, a viewport meta tag, title "Run-IQ", and an entry script at `/src/main.tsx`.
- [X] T007 [P] Create src/main.tsx rendering `<h1>Run-IQ</h1><p>Das Spiel folgt bald.</p>` with `createRoot` in src/main.tsx (placeholder, research R13)
- [X] T008 [P] Create .gitignore (node_modules, dist, storybook-static, coverage, .vite) and .dockerignore (node_modules, dist, storybook-static, .git) in .gitignore and .dockerignore
- [X] T009 Run `vp install` to generate and commit pnpm-lock.yaml. Verify with `vp toolchain` that Vite+ 1.11.1, core 8.4.4001, and Vitest 5.1.2 are used, and with `pnpm why vite` that only the core alias resolves (pnpm-lock.yaml).
- [X] T010 Create Dockerfile in Dockerfile, following https://viteplus.dev/guide/docker:
  - Stage `deps`: `FROM ghcr.io/voidzero-dev/vite-plus:1.11.1`, copy the manifests with
    `--chown=vp:vp`, then `vp install --frozen-lockfile`.
  - Stage `build-app`: `FROM deps`, copy the sources, `vp build`, then
    `RUN ! grep -rEil "storybook|\.stories" dist`.
  - Stage `app`: `FROM nginx:1.30.9-alpine3.24`, copy `dist` to `/usr/share/nginx/html`.
- [X] T011 Create compose.yaml with service `app` (build target `app`, port `8080:80`) in compose.yaml

**Checkpoint**: the toolchain works end to end.

**Run**: `vp dev` (placeholder page) · `vp check` · `vp build` · `docker compose up app` →
http://localhost:8080

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: tokens, fonts, base styles, icons, Storybook, and the test infrastructure that every
component depends on. Audit tests come first.

**⚠️ CRITICAL**: no component work starts before this phase is complete.

### Tests first (must fail before T017–T020)

- [X] T012 [P] Write tests/audit/tokens.audit.test.ts in tests/audit/tokens.audit.test.ts. It parses `src/design-system/tokens/tokens.css` and asserts:
  - every token name from contracts/tokens.md exists;
  - every approved pair is ≥ 4.5:1 (text-on-strong on easy, difficult, positive, and negative;
    ink on category, paper, and surface; muted on surface and paper);
  - ink on easy and on difficult is ≥ 3:1;
  - every `--shadow*` has blur `0` and no spread;
  - every `--radius-*` is ≤ 6px;
  - `@media (prefers-reduced-motion: reduce)` sets every `--motion-*` duration to `0ms`;
  - `--text-md` is ≥ 1rem.
- [X] T013 [P] Write tests/audit/styles.audit.test.ts in tests/audit/styles.audit.test.ts:
  - no hex, `rgb(`, `hsl(`, `px`, `rem`, or `em` literals in any `src/**/*.css` except
    `tokens.css` (allow `0`, `100%`, `1fr`);
  - no `linear-gradient`, `radial-gradient`, `conic-gradient`, `backdrop-filter`, or
    `filter: blur` anywhere in `src/`.
- [X] T014 [P] Write tests/audit/copy.audit.test.ts asserting that no file in `src/` contains "ß" in tests/audit/copy.audit.test.ts
- [X] T015 [P] Write tests/audit/boundaries.audit.test.ts in tests/audit/boundaries.audit.test.ts:
  - no `storybook` or `@storybook/*` import outside `*.stories.tsx` and `.storybook/`;
  - `src/design-system/index.ts` exports nothing from `docs/`, `compositions/`,
    `sample-data/`, or `*.stories.tsx`.
- [X] T016 Run `vp test` and confirm T012 fails (tokens.css missing) while T013–T015 pass on the empty tree (tests/audit/).

### Implementation

- [X] T017 Create src/design-system/tokens/tokens.css with every token and value from contracts/tokens.md verbatim (color, typography, border, radius, shadow, spacing `--space-1…6, --space-8`, `--size-tap-min: 2.75rem`, layout, motion), including the reduced-motion media query, in src/design-system/tokens/tokens.css
- [X] T018 [P] Download `archivo-latin-wght-normal.woff2` and `archivo-latin-ext-wght-normal.woff2` from `@fontsource-variable/archivo@5.3.1` (npm tarball, one time), together with `OFL.txt`, into src/design-system/fonts/. Then write `@font-face` rules (family "Archivo", `font-weight: 100 900`, `font-display: swap`, unicode ranges per subset) in src/design-system/tokens/fonts.css
- [X] T019 [P] Create src/design-system/tokens/base.css in src/design-system/tokens/base.css:
  - box-sizing reset;
  - `body` with paper background, ink text, `--font-family`, `--text-md`, `--leading-normal`;
  - `h1`–`h3` with `--weight-black` and `--leading-tight`;
  - `:focus-visible { outline: var(--border-width-strong) solid var(--color-focus); outline-offset: var(--space-1) }`;
  - a `.visually-hidden` utility.
- [X] T020 [P] Create src/design-system/global.css importing fonts.css, tokens.css, and base.css in that order in src/design-system/global.css
- [X] T021 [P] Create src/design-system/icons/Icon.tsx per contracts/components.md (`IconName = 'check' | 'cross' | 'hint' | 'arrow-right' | 'info' | 'alert'`; inline SVG, `currentColor`, `aria-hidden` unless `label` is given, then `role="img"` and `aria-label`) in src/design-system/icons/Icon.tsx
- [X] T022 Create src/design-system/index.ts exporting `Icon` and its types, and import `./design-system/global.css` in src/main.tsx (src/design-system/index.ts, src/main.tsx)
- [X] T023 Add pinned devDependencies `storybook@11.0.8`, `@storybook/react-vite@11.0.8`, `@storybook/addon-docs@11.0.8`, `@storybook/addon-a11y@11.0.8`, `@storybook/addon-vitest@11.0.8`, `@vitest/browser-playwright@5.1.2`, `playwright@1.66.1`, plus scripts `storybook: storybook dev -p 6006` and `build-storybook: storybook build`, then run `vp install` (package.json, pnpm-lock.yaml)
- [X] T024 Create .storybook/main.ts in .storybook/main.ts **manually** (research R2: `storybook init` may not detect Vite+):
  - framework `@storybook/react-vite`;
  - stories `../src/**/*.stories.tsx`;
  - addons docs, a11y, and vitest;
  - `core.disableTelemetry: true`;
  - `typescript.reactDocgen: 'react-docgen'`.
- [X] T025 [P] Create .storybook/preview.tsx in .storybook/preview.tsx:
  - import `../src/design-system/global.css`;
  - `parameters.a11y.test = 'error'` and axe `runOnly` tags `wcag2a`, `wcag2aa`, `wcag21aa`,
    `wcag22aa`;
  - viewports 320×568, 390×844, 768×1024, 1440×900;
  - a decorator setting `document.documentElement.lang = 'de-CH'`.
- [X] T026 [P] Create .storybook/vitest.setup.ts in .storybook/vitest.setup.ts:
  - `setProjectAnnotations([a11yAnnotations, previewAnnotations])`;
  - a global `afterEach` asserting no horizontal overflow
    (`document.documentElement.scrollWidth <= clientWidth`);
  - in the same `afterEach`, every visible `button, a[href], input, select, textarea, [role=button], [role=radio]` (or its associated label) measures ≥ 44×44 px.
- [X] T027 Extend `test.projects` in vite.config.ts with `storybook-mobile` and `storybook-desktop` in vite.config.ts:
  - `extends: true`, plugin `storybookTest({ configDir: '.storybook', storybookScript: 'vp run storybook' })`;
  - browser enabled, provider `playwright()` from `vite-plus/test/browser-playwright`, headless;
  - instance `chromium` with viewport `{ width: 320, height: 568 }` and
    `{ width: 1440, height: 900 }` respectively;
  - `setupFiles: ['.storybook/vitest.setup.ts']`.
- [X] T028 [P] Create story-only docs helpers `TokenTable.tsx` (reads computed custom properties and shows name, value, and usage) and `ContrastTable.tsx` (computes WCAG ratios for the approved pairs) in src/design-system/docs/
- [X] T029 Create src/design-system/docs/Tokens.stories.tsx (title "Grundlagen/Tokens": color, typography, border, radius, shadow, spacing, motion, and contrast tables) and src/design-system/icons/Icon.stories.tsx (all icons, decorative and labeled) in src/design-system/docs/Tokens.stories.tsx and src/design-system/icons/Icon.stories.tsx
- [X] T030 Extend the Dockerfile with stage `build-storybook` (`FROM deps`, copy sources, `vp run build-storybook`) and stage `storybook` (`FROM nginx:1.30.9-alpine3.24`, copy `storybook-static`), and add a `storybook` service (target `storybook`, port `6006:80`) in Dockerfile and compose.yaml
- [X] T031 Run `vp exec playwright install chromium`, then `vp test`. All audits and the Tokens and Icon stories pass in both Storybook projects (vite.config.ts, .storybook/).

**Checkpoint**: the foundation is ready.

**Run**: `vp test` · `vp run storybook` → "Grundlagen/Tokens" · `docker compose up` → app on
:8080, Storybook on :6006

---

## Phase 3: User Story 1 – Design tokens and button foundation (Priority: P1) 🎯 MVP

**Goal**: a developer can style anything with the tokens and build every game action with
the Button.

**Independent Test**: open the token docs and every Button story at 320 px and 1440 px; operate
each button by touch, mouse, and keyboard.

### Tests for User Story 1 (write first, must fail)

- [X] T032 [US1] Write src/design-system/components/Button/Button.stories.tsx in src/design-system/components/Button/Button.stories.tsx:
  - stories: Primary, Secondary, Positive, Negative, WithIcon, FullWidth, Disabled, and
    LongLabel (German labels such as "Lösung zeigen" and "Hinweis zeigen");
  - play: Enter and Space each call `onClick` once (`fn()`);
  - play: a click calls it once, and Disabled calls it never;
  - play: while pressed (`pointerdown`), the computed `box-shadow` collapses to the
    `--shadow-pressed` value and `transform` shifts by `--shadow-offset`;
  - play: Tab focuses the button and `:focus-visible` shows an outline width of at least
    `--border-width-strong`.

### Implementation for User Story 1

- [X] T033 [US1] Implement src/design-system/components/Button/Button.tsx per contracts/components.md in src/design-system/components/Button/Button.tsx:
  - `variant?: 'primary' | 'secondary' | 'positive' | 'negative'`, default `'primary'`;
  - `icon?: IconName`, `fullWidth?`, `disabled?`;
  - a native `<button type="button">` unless `type` is given;
  - no `className` passthrough.
- [X] T034 [US1] Create src/design-system/components/Button/Button.module.css in src/design-system/components/Button/Button.module.css, using tokens only:
  - variants: primary = category yellow with ink text, secondary = surface, positive =
    positive with text-on-strong, negative = negative with text-on-strong;
  - `--border`, `--shadow`, `--radius-sm`, `min-height: var(--size-tap-min)`,
    `--text-lg`, `--weight-bold`;
  - hover (`@media (hover: hover)`): darker border or offset change;
  - `:active`: `box-shadow: var(--shadow-pressed)` and
    `transform: translate(var(--shadow-offset), var(--shadow-offset))`, with transition
    `var(--motion-duration)`;
  - disabled: muted text that still meets AA.
- [X] T035 [US1] Export `Button` and its types from src/design-system/index.ts, and render the placeholder in src/main.tsx with a disabled `<Button>Das Spiel folgt bald</Button>` under the `<h1>` (src/design-system/index.ts, src/main.tsx)

**Checkpoint**: US1 is complete; tokens and Button are documented and tested.

**Run**: `vp test` (Button stories green at 320 px and 1440 px) · `vp run storybook` →
"Komponenten/Button" · `vp dev` (styled placeholder)

---

## Phase 4: User Story 2 – Quiz card and answer options (Priority: P1)

**Goal**: show a card in every turn moment (question, options, solution, memory cue, memory
hint) without leaking hidden information.

**Independent Test**: open each QuizCard and AnswerOption story in both difficulties and check
what is and isn't in the DOM and accessibility tree.

### Tests for User Story 2 (write first, must fail)

- [ ] T036 [P] [US2] Write src/design-system/components/QuizCard/segmentQuestion.test.ts in src/design-system/components/QuizCard/segmentQuestion.test.ts covering the data-model rules verbatim:
  1. "Joining all segment texts returns `question` unchanged".
  2. "Only the **first** occurrence of the cue and of the hint is marked".
  3. "If the cue or hint is empty or not found, it is not marked and no error is raised".
  4. "If the cue and hint ranges overlap, only the cue is marked".
  5. "Without `markings`, a single unmarked segment is returned".
- [ ] T037 [P] [US2] Create original German story sample data in src/design-system/sample-data/sampleCards.ts:
  - 2 easy and 2 difficult cards (Swiss spelling, no "ß", not from Swiss IQ);
  - one long card at the limits (question 300 characters, options 80 characters, category
    30 characters);
  - one card whose cue appears twice;
  - one card without `funFact`.
- [ ] T038 [P] [US2] Write src/design-system/components/AnswerOption/AnswerOption.stories.tsx in src/design-system/components/AnswerOption/AnswerOption.stories.tsx:
  - stories: Neutral, Correct, NotCorrect, LongText (80 characters);
  - play: Correct shows the text "Richtig" and a check icon;
  - play: NotCorrect text stays readable (axe contrast);
  - play: no element has an interactive role (display only, FR-028).
- [ ] T039 [P] [US2] Write src/design-system/components/QuizCard/QuizCard.stories.tsx in src/design-system/components/QuizCard/QuizCard.stories.tsx:
  - stories for each `view` (`question`, `question-options`, `solution`, `memory-cue`,
    `memory-hint`) × `easy` and `difficult`, plus WithMarkings, SolutionWithoutFunFact,
    LongContent, CueNotFound, and CueTwice;
  - play: "Einfach" or "Schwierig" text and the category label are present;
  - play: in `question`, the options, solution, and funFact texts are absent from
    `canvasElement` (`queryByText` returns null) — check the HTML as well;
  - play: in `memory-cue`, the question and hint texts are absent;
  - play: in `memory-hint`, only the cue and hint are present;
  - play: markings have accessible names containing "Stichwort" and "Hinweis";
  - play: in `solution`, the correct option shows "Richtig", and funFact appears under
    "Wusstest du?" only when given.

### Implementation for User Story 2

- [ ] T040 [US2] Implement `segmentQuestion(question, markings?) → QuestionSegment[]` (`{ text: string; mark: 'cue' | 'hint' | null }`) in src/design-system/components/QuizCard/segmentQuestion.ts
- [ ] T041 [P] [US2] Implement src/design-system/components/AnswerOption/AnswerOption.tsx and AnswerOption.module.css in src/design-system/components/AnswerOption/:
  - props `letter: 'A' | 'B' | 'C'`, `text`, `state?: 'neutral' | 'correct' | 'not-correct'`;
  - letter badge, border, shadow;
  - correct = positive marker, check icon, and "Richtig";
  - not-correct = muted.
- [ ] T042 [US2] Implement src/design-system/components/QuizCard/QuizCard.tsx in src/design-system/components/QuizCard/QuizCard.tsx:
  - discriminated union props from contracts/components.md (each view receives only its
    fields);
  - yellow category label and difficulty text badge;
  - question rendered from `segmentQuestion`, with visually hidden prefixes "Stichwort:" and
    "Hinweis:";
  - options rendered through AnswerOption;
  - funFact section "Wusstest du?" only when present.
- [ ] T043 [US2] Create src/design-system/components/QuizCard/QuizCard.module.css in src/design-system/components/QuizCard/QuizCard.module.css:
  - easy face `--color-easy` and difficult face `--color-difficult`, with
    `--color-text-on-strong`;
  - `--border-width-strong`, `--shadow-lg`, `--radius-none`;
  - cue `text-decoration: underline` (single) and hint `text-decoration: underline double`,
    using the token thickness;
  - question `--text-xl`, memory cue `--text-2xl`;
  - long text wraps at 320 px.
- [ ] T044 [US2] Export `QuizCard`, `AnswerOption`, `segmentQuestion`, and their types from src/design-system/index.ts

**Checkpoint**: US2 is complete; cards render every turn state with fairness verified.

**Run**: `vp test` · `vp run storybook` → "Komponenten/QuizCard", "Komponenten/AnswerOption"

---

## Phase 5: User Story 3 – Score display, turn banner, Correct/Wrong controls (Priority: P2)

**Goal**: show both players' IQs, the active player, round and progress, and give the reader
two large judge controls.

**Independent Test**: open each story at 320 px and 1440 px using touch and keyboard.

### Tests for User Story 3 (write first, must fail)

- [ ] T045 [P] [US3] Write src/design-system/components/ScoreBoard/ScoreBoard.stories.tsx in src/design-system/components/ScoreBoard/ScoreBoard.stories.tsx:
  - stories: Default (100:100), ActivePlayer1, ActivePlayer2, LastChangePlus4,
    LastChangePlus2, LastChangeMinus2, Tie, Low52High196, LongNames (20 characters),
    ResultWinner, ResultDraw;
  - play: "am Zug" text appears for the active player;
  - play: "+4", "+2", and "−2" (U+2212) are rendered;
  - play: an `aria-live="polite"` region contains "Spieler 1: plus 4, IQ 104" after the
    `lastChange` arg changes;
  - play: the result shows "… gewinnt" or "Unentschieden";
  - play: both panels share one row at 320 px (same `offsetTop`).
- [ ] T046 [P] [US3] Write src/design-system/components/TurnBanner/TurnBanner.stories.tsx in src/design-system/components/TurnBanner/TurnBanner.stories.tsx:
  - stories: Quiz, Memory, FirstCard, LastCard, LongName;
  - play: the texts "{name} ist am Zug", "Quizrunde" or "Gedächtnisrunde", and
    "Karte 3 von 12" are shown.
- [ ] T047 [P] [US3] Write src/design-system/components/JudgeControls/JudgeControls.stories.tsx in src/design-system/components/JudgeControls/JudgeControls.stories.tsx:
  - stories: Enabled, Disabled;
  - play: "Richtig" and "Falsch" each call only their own callback via click, Enter, and
    Space;
  - play: Disabled calls nothing;
  - play: a group labeled "Antwort bewerten" exists;
  - play: the gap between the buttons is ≥ the `--space-4` computed value.

### Implementation for User Story 3

- [ ] T048 [P] [US3] Implement src/design-system/components/ScoreBoard/ScoreBoard.tsx and ScoreBoard.module.css per contracts/components.md in src/design-system/components/ScoreBoard/:
  - `players: readonly [PlayerDisplayData, PlayerDisplayData]`, where `name` is "1–20
    characters; wraps, never truncated", `iq` has a "display range 52–196; tabular figures,
    width reserved for 3 digits", and `lastChange?: 4 | 2 | -2`;
  - `activePlayer?: 0 | 1`;
  - `result?` (when set, `activePlayer` is ignored);
  - a polite live region.
- [ ] T049 [P] [US3] Implement src/design-system/components/TurnBanner/TurnBanner.tsx and TurnBanner.module.css (`playerName`, `round: 'quiz' | 'memory'`, `cardNumber` 1–12, `cardTotal` default 12) in src/design-system/components/TurnBanner/
- [ ] T050 [P] [US3] Implement src/design-system/components/JudgeControls/JudgeControls.tsx and JudgeControls.module.css in src/design-system/components/JudgeControls/:
  - two `Button`s: `positive` with the check icon "Richtig" and `negative` with the cross icon
    "Falsch";
  - `role="group"` with `aria-label="Antwort bewerten"`;
  - gap `--space-4`; side by side, stacking only if needed at 320 px.
- [ ] T051 [US3] Export `ScoreBoard`, `TurnBanner`, `JudgeControls`, and their types from src/design-system/index.ts

**Checkpoint**: US3 is complete.

**Run**: `vp test` · `vp run storybook` → "Komponenten/ScoreBoard", "TurnBanner",
"JudgeControls"

---

## Phase 6: User Story 4 – Pass the device, difficulty selector, name input, dialog (Priority: P2)

**Goal**: the moments around turns: hand-over, setup choices, and confirmations.

**Independent Test**: complete each interaction by touch only and by keyboard only.

### Tests for User Story 4 (write first, must fail)

- [ ] T052 [P] [US4] Write src/design-system/components/PassDeviceScreen/PassDeviceScreen.stories.tsx in src/design-system/components/PassDeviceScreen/PassDeviceScreen.stories.tsx:
  - stories: Default ("Anna"), WithRoundMessage ("Die Gedächtnisrunde beginnt"), LongName;
  - play: "Gib das Gerät an Anna weiter" is shown;
  - play: the message is rendered above the prompt;
  - play: the button "Ich bin Anna – los geht's" calls `onConfirm` via click and Enter;
  - play: the component renders no props-supplied card content (it has none).
- [ ] T053 [P] [US4] Write src/design-system/components/DifficultySelector/DifficultySelector.stories.tsx in src/design-system/components/DifficultySelector/DifficultySelector.stories.tsx:
  - stories: NoneSelected, Easy, Difficult;
  - play: there are exactly two radios, "Einfach" and "Schwierig";
  - play: ArrowRight and ArrowDown move the selection and call `onChange('difficult')`;
  - play: the selected tile shows a check icon;
  - play: the legend is "Schwierigkeit wählen".
- [ ] T054 [P] [US4] Write src/design-system/components/Dialog/Dialog.stories.tsx in src/design-system/components/Dialog/Dialog.stories.tsx:
  - stories: Dismissible, NonDismissible, OneAction, TwoActions, LongContent (fits 320×568
    and scrolls the body);
  - play: when opened from a trigger button, focus is inside the dialog;
  - play: Tab cycles within the dialog;
  - play: Escape calls `onDismiss` when dismissible and does nothing when non-dismissible;
  - play: after closing, focus returns to the trigger;
  - play: "Abbrechen" calls the secondary action.
- [ ] T055 [P] [US4] Write src/design-system/components/NameInput/NameInput.stories.tsx in src/design-system/components/NameInput/NameInput.stories.tsx:
  - stories: Empty (placeholder "z. B. Anna"), Filled, AtLimit (20 characters), Error
    ("Bitte gib einen Namen ein"), Disabled;
  - play: the visible label "Name Spieler 1" is associated with the input;
  - play: typing 25 characters keeps 20 and the counter shows "20/20";
  - play: Error sets `aria-invalid="true"`, and `aria-describedby` points to the message,
    which has an alert icon.

### Implementation for User Story 4

- [ ] T056 [P] [US4] Implement src/design-system/components/PassDeviceScreen/PassDeviceScreen.tsx and PassDeviceScreen.module.css (`playerName`, `message?`, `onConfirm`; full-height paper surface, name at `--text-3xl`, full-width primary Button) in src/design-system/components/PassDeviceScreen/
- [ ] T057 [P] [US4] Implement src/design-system/components/DifficultySelector/DifficultySelector.tsx and DifficultySelector.module.css in src/design-system/components/DifficultySelector/:
  - native `fieldset`, `legend`, and two `input type="radio"` elements styled as tiles;
  - easy tile `--color-easy` and difficult tile `--color-difficult`;
  - selected: `--border-width-strong` plus a check icon;
  - props `value: Difficulty | null`, `onChange`, `legend?`, `name?`.
- [ ] T058 [P] [US4] Implement src/design-system/components/Dialog/Dialog.tsx and Dialog.module.css in src/design-system/components/Dialog/:
  - native `<dialog>` with `showModal()` and `close()` driven by `open`;
  - the `cancel` event: `preventDefault()` when `dismissible === false`, otherwise
    `onDismiss`;
  - a backdrop click dismisses only when dismissible;
  - backdrop `--color-backdrop` with no blur;
  - title as `h2` linked by `aria-labelledby`;
  - the body scrolls and the actions stay visible.
- [ ] T059 [P] [US4] Implement src/design-system/components/NameInput/NameInput.tsx and NameInput.module.css (`label`, `value`, `onChange`, `placeholder?`, `maxLength` default 20, `error?`, `disabled?`; counter "{n}/{max}") in src/design-system/components/NameInput/
- [ ] T060 [US4] Export `PassDeviceScreen`, `DifficultySelector`, `Dialog`, `NameInput`, and their types from src/design-system/index.ts

**Checkpoint**: US4 is complete; all 10 components are done.

**Run**: `vp test` · `vp run storybook` → "Komponenten/*"

---

## Phase 7: User Story 5 – Reference screen compositions (Priority: P3)

**Goal**: prove that every game screen can be built from the design system alone.

**Independent Test**: open each "Bildschirme/*" story; it uses only design-system components
and plain text, and is usable at 320, 390, 768, and 1440 px.

### Tests for User Story 5 (write first, must fail)

- [ ] T061 [US5] Extend tests/audit/boundaries.audit.test.ts in tests/audit/boundaries.audit.test.ts:
  - files in `src/design-system/compositions/` import only from `../index`, `../sample-data`,
    and `storybook`/`@storybook/*`;
  - they contain no `.css` import, `style=`, or `className=`;
  - the directory contains exactly 11 composition stories.
- [ ] T062 [P] [US5] Write src/design-system/layout/Layout.stories.tsx (Screen with content, Stack with gaps 1–8, Cluster wrapping at 320 px) in src/design-system/layout/Layout.stories.tsx

### Implementation for User Story 5

- [ ] T063 [US5] Implement the layout helpers in src/design-system/layout/:
  - `Screen` (paper background, `--layout-gutter` padding, centered `--layout-max-width`);
  - `Stack` (`gap?: SpaceToken`, vertical);
  - `Cluster` (`gap?`, `align?`, horizontal wrap);
  - each with its own `.module.css` (Screen.tsx, Stack.tsx, Cluster.tsx).
- [ ] T064 [US5] Export `Screen`, `Stack`, `Cluster`, and `SpaceToken` from src/design-system/index.ts
- [ ] T065 [P] [US5] Create compositions Setup.stories.tsx (title "Bildschirme/Spielstart": h1 "Run-IQ", NameInput ×2, DifficultySelector, primary Button "Spiel starten") and PassDevice.stories.tsx in src/design-system/compositions/
- [ ] T066 [P] [US5] Create compositions QuizQuestion.stories.tsx, QuizWithOptions.stories.tsx, and SolutionJudge.stories.tsx (TurnBanner, ScoreBoard, QuizCard in the matching view, Buttons "Hinweis zeigen" / "Lösung zeigen", JudgeControls) in src/design-system/compositions/
- [ ] T067 [P] [US5] Create compositions MemoryCue.stories.tsx, MemoryHint.stories.tsx, and RoundTransition.stories.tsx (PassDeviceScreen with the message "Die Gedächtnisrunde beginnt") in src/design-system/compositions/
- [ ] T068 [P] [US5] Create compositions GameEndWin.stories.tsx, GameEndDraw.stories.tsx (ScoreBoard `result`, Button "Neues Spiel"), and QuitConfirm.stories.tsx (Dialog "Spiel wirklich beenden?", actions "Beenden" / "Abbrechen") in src/design-system/compositions/
- [ ] T069 [US5] Rebuild the placeholder in src/main.tsx with `Screen` and `Stack` ("Run-IQ" `h1`, "Das Spiel folgt bald." paragraph), with no CSS of its own, in src/main.tsx

**Checkpoint**: US5 is complete; 11 reference screens are tested for axe, overflow, and tap size.

**Run**: `vp test` · `vp run storybook` → "Bildschirme/*" · `vp dev`

---

## Phase 8: Polish and Cross-Cutting Concerns

**Purpose**: quality gates, documentation, and validation of the success criteria.

- [ ] T070 [P] Create README.md (English) in README.md:
  - project summary;
  - prerequisites (`vp`, Docker);
  - commands `vp dev`, `vp check`, `vp test`, `vp build`, `vp run storybook`,
    `docker compose up`;
  - design-system conventions (tokens only, stories for every shared component, German UI
    copy).
- [ ] T071 [P] Add a "Grundlagen/Einführung" docs story listing the component catalog and the composition rules (story-only) in src/design-system/docs/Introduction.stories.tsx
- [ ] T072 Run the full quickstart.md steps 1–6. Confirm `vp check`, `vp test`, `vp build`, the `dist` grep, `docker compose build`, and `docker compose up`, and do the manual keyboard and reduced-motion walkthrough (specs/001-design-system/quickstart.md).
- [ ] T073 Verify SC-009: time one developer assembling a new screen from the catalog (target under 30 minutes) and record the result in specs/001-design-system/checklists/requirements.md

**Run**: `docker compose up` → app :8080 and Storybook :6006

---

## Dependencies and Execution Order

### Phase dependencies

- **Setup (1)**: no dependencies.
- **Foundational (2)**: depends on Setup and blocks all stories.
- **US1 (3)**: after Foundational. Button is used by US3, US4, and US5.
- **US2 (4)**: after US1 (QuizCard reuses Icon; the Button is not required, so it could start
  in parallel with US1 once Foundational is done).
- **US3 (5)**: after US1 (JudgeControls uses Button).
- **US4 (6)**: after US1 (PassDeviceScreen and Dialog use Button).
- **US5 (7)**: after US1–US4, because compositions use every component.
- **Polish (8)**: after all stories.

### Within each story

The story file (with play functions) or unit test comes first and fails. Then come the
component, its CSS Module, and the export from `index.ts`. `vp test` is green at each
checkpoint.

### Parallel opportunities

- Setup: T003, T004, T006, T007, T008.
- Foundational tests T012–T015; implementation T018–T021, T025, T026, T028.
- US2: T036–T039 in parallel, then T041 in parallel with T040.
- US3: all three story files (T045–T047), then all three components (T048–T050).
- US4: all four story files (T052–T055), then all four components (T056–T059).
- US5: compositions T065–T068.
- After US1, US2, US3, and US4 can proceed in parallel.

## Parallel Example: User Story 4

```bash
Task: "Write PassDeviceScreen.stories.tsx in src/design-system/components/PassDeviceScreen/"
Task: "Write DifficultySelector.stories.tsx in src/design-system/components/DifficultySelector/"
Task: "Write Dialog.stories.tsx in src/design-system/components/Dialog/"
Task: "Write NameInput.stories.tsx in src/design-system/components/NameInput/"
# then, once all four fail as expected:
Task: "Implement PassDeviceScreen in src/design-system/components/PassDeviceScreen/"
Task: "Implement DifficultySelector in src/design-system/components/DifficultySelector/"
Task: "Implement Dialog in src/design-system/components/Dialog/"
Task: "Implement NameInput in src/design-system/components/NameInput/"
```

## Implementation Strategy

### MVP first

Setup, then Foundational, then US1. Stop and validate: tokens and Button are documented and
tested, and the placeholder app runs in Docker.

### Incremental delivery

US2 (card), US3 (status), US4 (flow), then US5 (screens). Each phase ends green and runnable.
Feature 002 needs US1–US4 at minimum, and US5's layout helpers for its screens.

## Notes

- Commit after each task or checkpoint. Never commit failing `vp check`.
- Stories are tests: every new state needs a story, and every story runs axe plus the overflow
  and tap-target checks.
- All sample text is original German (Swiss spelling, no "ß").
