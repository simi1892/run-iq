# Implementation Plan: Run-IQ Local Game

**Branch**: `002-local-game` (spec directory; work on `main`) | **Date**: 2026-12-23 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-local-game/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

Build the complete local two-player Run-IQ game (start, difficulty, 24 quiz turns, transition,
24 memory turns, results) on the feature 001 design system and toolchain. It has three layers:

1. **Pure TypeScript engine** (`src/engine/`), written test-first.
   - A serializable `GameState` with a 5-phase state machine and explicit actions.
   - A result-returning reducer and injectable `Random`.
   - Both deals computed at game creation.
2. **Card content** (`src/cards/` and `cards/`).
   - A JSON card file validated by a hand-written validator, shared between build time (an
     inline Vite plugin that fails the build) and load time (a German error screen).
   - 48 original sample cards, and a git-ignored private file that replaces them.
3. **React app** (`src/app/`, `src/persistence/`).
   - No router or state library: `useReducer` around the engine.
   - The screen is derived from state.
   - `localStorage` persistence after every action, with ids plus a deck fingerprint.
   - Fairness-safe resume.

Three small design-system extensions (Notice, disabled difficulty options, a secondary action on
the hand-over screen) are added to `src/design-system/` first.

## Technical Context

**Language/Version**: TypeScript 7.1.2 (strict), React 19.3.1; Node.js 26.15.1 for tooling (reused
from 001)

**Primary Dependencies**: unchanged from [001 plan](../001-design-system/plan.md#technical-context),
plus `axe-core@4.14.1` (dev, app-screen accessibility tests; justified below). No router, state,
schema, or random library.

**Storage**: browser `localStorage`, key `run-iq:game`, versioned envelope (ids plus
fingerprint, under 3 KB)

**Testing**: `vp test` runs these projects:

- `unit` (Node): engine, cards, persistence, audits.
- `app` (new; Chromium browser mode at 320 × 568 and 1440 × 900): full-flow UI tests with
  `axe-core`.
- `storybook-*` (from 001): design-system stories, including the new extensions.

**Target Platform**: current mobile Safari, Chrome, Firefox, and Edge. Static files served by
nginx (001 Docker setup). Fully offline after load.

**Project Type**: single-project web frontend (same repository layout as 001)

**Performance Goals**:

- Each tap's screen update is under 100 ms on a mid-range phone (synchronous pure reducer plus a
  local save under 3 KB).
- Creating a game is under 10 ms with a pool of 1,000 cards.
- The 1,000-game simulation test runs in under 5 s.

**Constraints**:

- Constitution Principles I–VIII; engine purity.
- No hidden content in the DOM.
- The private card file is never committed.
- German Swiss copy.
- Only design-system components in screens.

**Scale/Scope**: 2 players, 48 turns per game, about 10 screens, 48 sample cards, private pools
up to about 1,000 cards.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle / Constraint | How this plan complies | Status |
|---|------------------------|------------------------|--------|
| I | Local-first 1v1 MVP; answers aloud; German Swiss UI; English code | One device, no backend or network; the reader taps "Richtig"/"Falsch" and there's no answer input; all copy is German; an audit for "ß" | ✅ Pass |
| II | Fair play and hidden information | `cardView` passes the design-system `QuizCard` only the allowed fields (E13); a handover screen before every turn; `resume()` lands on handover, never on revealed content; app tests assert withheld text is absent from the DOM; hint and solution flags persist, so a reload can't undo them | ✅ Pass |
| III | Game rules invariant | Engine encodes IQ 100, strict alternation (Spieler 1 starts both rounds, consistent with 24-turn rounds), difficulty fixed per game, 24 unique cards dealt 12/12, the same 24 reshuffled for memory, +4/+2/−2 in both rounds, higher IQ wins or a draw; no other score changes | ✅ Pass |
| IV | Content integrity and privacy | Cards in `cards/*.json`, separate from code; validated at build and at load; exact-substring cue and hint; unique ids; unique cues per game; at least 24 eligible cards per difficulty; `cards/private/*` git-ignored with an audit test; 48 original samples | ✅ Pass |
| V | Pure, serializable engine; injectable randomness; persistence | `src/engine/` has no UI, browser, or storage imports (audited); plain JSON state (E11); explicit actions; `Random` injected (seeded in tests, crypto in the app); illegal actions rejected without corrupting state (E7); a versioned, validated save after every action | ✅ Pass |
| VI | Test-first engine (non-negotiable) | E1–E13 and the card-rule tests are written and failing before the implementation; they cover every scoring path, turn order, both round transitions, the game end, and card uniqueness | ✅ Pass |
| VII | Neobrutalist, accessible design; stories for shared components | Screens use only design-system components; the 3 extensions get stories first; axe, 320 px, and 44 px checks on every screen; focus moves to the heading on screen change; text plus icons, not only color | ✅ Pass |
| VIII | Simplicity and scope discipline | No router, state library, schema library, or RNG library; a 10-line render helper instead of a test library; no names, statistics, or multi-device work | ✅ Pass |
| T1 | Vite+ only (Storybook is the dev-only exception) | `vp dev/check/test/build`; the card plugin is inline in `vite.config.ts`; app tests run in `vp test`, not Storybook | ✅ Pass |
| T2 | Storybook not shipped | Unchanged from 001 (lint rule, audit, `dist/` grep in Docker) | ✅ Pass |
| T3 | Strict TypeScript and React; minimal, justified dependencies | One new dev dependency (below) | ✅ Pass |
| T4 | Docker | 001 Dockerfile and Compose reused; the build fails on invalid cards; a private file stays local (documented) | ✅ Pass |
| Q | Quality gates | `vp check`, `vp test`, `vp build`, `docker compose build`; engine tests first | ✅ Pass |

**Dependency justification**:

| Dependency | Kind | Why it's needed | Why the existing tools aren't enough |
|------------|------|-----------------|--------------------------------------|
| `axe-core@4.14.1` | dev | WCAG checks of app screens (SC-009) in the `app` browser tests | The Storybook a11y addon only runs on stories, and the constitution limits Storybook to the design system. pnpm doesn't expose the addon's transitive `axe-core`. The same version deduplicates with the addon |

**Rejected dependencies** (see [research.md](./research.md)): React Router or TanStack Router
(R9), Zustand or Redux (R9), XState (R2), Zod, Valibot, or Ajv (R5), seedrandom (R3), Testing
Library or `vitest-browser-react` (R9).

## Project Structure

### Documentation (this feature)

```text
specs/002-local-game/
├── plan.md                 # This file
├── research.md             # Phase 0 decisions R1–R12
├── data-model.md           # GameState, actions, transitions, selectors, save, AppState, screen map
├── quickstart.md           # Validation guide
├── contracts/
│   ├── engine.md           # Engine API + guarantees E1–E13 + cardView fairness table
│   ├── card-file.md        # File locations, format v1, rules, problem codes, messages
│   └── persistence-and-screens.md   # Storage API P1–P6, screen catalog with German copy
├── checklists/requirements.md
└── tasks.md                # /speckit.tasks (not created here)
```

### Source Code (repository root; additions to the 001 layout)

```text
.gitignore                         # + cards/private/*  and  !cards/private/README.md
vite.config.ts                     # + inline plugin "run-iq-cards" (virtual:run-iq/cards) + test project "app"

cards/
├── sample-cards.json              # 48 original cards (24 easy, 24 difficult), format v1
└── private/
    └── README.md                  # tracked; cards.json next to it is git-ignored

src/
├── main.tsx                       # wires App with real cardSource, localStorage, crypto Random
├── engine/                        # PURE: no React/DOM/storage/app imports
│   ├── index.ts
│   ├── types.ts                   # Card, GameState, Action, Phase, CardView, EngineError
│   ├── random.ts                  # Random, createSeededRandom (mulberry32), shuffle
│   ├── deck.ts                    # normalizeCue, playableDifficulties, selectDeck, deckFingerprint
│   ├── game.ts                    # createGame, reduce, resume
│   ├── selectors.ts               # answeringPlayer, readerPlayer, currentCardId, cardProgress, cardView, outcome
│   ├── guards.ts                  # isGameState
│   └── __tests__/                 # written first: game.test.ts, scoring.test.ts, turn-order.test.ts,
│                                  #   transitions.test.ts, guards.test.ts, resume.test.ts,
│                                  #   card-view.test.ts, simulation.test.ts, fixtures.ts
├── cards/
│   ├── validate.ts                # validateCardFile(raw) → { ok, cards } | { ok: false, problems }
│   ├── messages.ts                # formatProblemDe / formatProblemEn
│   ├── load.ts                    # loadCardSet(virtual module) → CardSet | problems
│   ├── virtual-cards.d.ts         # types for virtual:run-iq/cards
│   └── __tests__/                 # validate.test.ts (one fixture per code), sample-cards.test.ts
├── persistence/
│   ├── storage.ts                 # StorageLike, SAVE_KEY, probeStorage, save, load, clear
│   └── __tests__/storage.test.ts  # fake storage: P1–P6
├── app/
│   ├── App.tsx                    # useReducer(appReducer); props: cardSource, storage, random
│   ├── appReducer.ts              # AppState transitions; wraps engine reduce
│   ├── cryptoRandom.ts            # createCryptoRandom() (platform Random)
│   ├── copy.ts                    # German UI strings (single place, audited for "ß")
│   ├── screens/                   # Start, Difficulty, Handover, Turn, ScoreChange, Transition,
│   │                              #   Results, CardError, QuitDialog (composition only)
│   └── __tests__/                 # *.browser.test.tsx: full-game, fairness, reload, quit,
│                                  #   card-error, a11y (axe + overflow), render helper
└── design-system/                 # from 001, plus extensions (R10):
    └── components/
        ├── Notice/                # new: Notice.tsx, Notice.module.css, Notice.stories.tsx
        ├── DifficultySelector/    # + per-option disabled/description, stories
        └── PassDeviceScreen/      # + secondaryAction, stories

tests/audit/
├── engine-purity.audit.test.ts    # src/engine imports nothing outside src/engine
├── private-cards.audit.test.ts    # git check-ignore cards/private/cards.json succeeds
└── copy.audit.test.ts             # (001) extended to cards/sample-cards.json
```

**Structure decision**: one project, with layers as sibling folders under `src/`. Dependencies
point inward only: `app` → `persistence` / `cards` / `engine` / `design-system`; `persistence` →
`engine`; `cards` → `engine` types; `engine` → nothing. The audit tests enforce engine purity.
`vite.config.ts` imports `src/cards/validate.ts` for build-time validation (a pure module, no
Vite-specific code inside).

## Phase 0: Research (complete)

All unknowns are resolved in [research.md](./research.md):

- R1: reuse the 001 toolchain.
- R2: engine shape.
- R3: randomness.
- R4: up-front deals.
- R5: validator.
- R6: card source plugin.
- R7: private file and Git.
- R8: persistence.
- R9: no router or state library; app tests and axe.
- R10: design-system extensions.
- R11: deck selection.
- R12: resume fairness.

## Phase 1: Design and Contracts (complete)

- [data-model.md](./data-model.md): state, invariants, the transition table, selectors, the
  save envelope, `AppState`, and the screen map.
- [contracts/engine.md](./contracts/engine.md): the API, guarantees E1–E13, and the `cardView`
  fairness mapping.
- [contracts/card-file.md](./contracts/card-file.md): locations, format v1, 16 problem codes
  with German and English messages, and build vs load behavior.
- [contracts/persistence-and-screens.md](./contracts/persistence-and-screens.md): the storage
  API, P1–P6, and the screen catalog with German copy.
- [quickstart.md](./quickstart.md): validation steps.

### Implementation notes for `/speckit.tasks`

1. **Dependency on 001**: the 001 design-system tasks must be complete, or at least US1 and US2
   plus ScoreBoard, TurnBanner, JudgeControls, PassDeviceScreen, DifficultySelector, and Dialog,
   before the screens are built.
2. **Engine first** (Principle VI):
   1. `types.ts` and `fixtures.ts`.
   2. Failing tests for E1–E13.
   3. The implementation.
   4. The 1,000-game simulation.
3. **Cards**:
   1. Failing validator tests (one fixture per problem code).
   2. The validator and its messages.
   3. The inline Vite plugin.
   4. Author the 48 original German sample cards (Swiss spelling, distinct cues, nothing copied
      from Swiss IQ).
   5. The `.gitignore` entry plus the audit.
4. **Persistence**: P1–P6 tests with a fake storage, then the implementation.
5. **Design-system extensions** (Notice, DifficultySelector, PassDeviceScreen) with stories,
   before the screens.
6. **App**: `appReducer`, the screens in user-story order (US1 quiz, then US2 memory and
   results, US3 resume, US4 quit, US5 card errors), and the browser tests per story.
7. **Gates**: `vp check`, `vp test`, `vp build`, `docker compose build`.

## Constitution Check: post-design re-evaluation

Re-checked against the Phase 1 artifacts:

- The `cardView` table (contracts/engine.md) and the screen catalog withhold all content until
  it's allowed.
- The transition table implements Principle III exactly, with no extra rules. "Spieler 1 starts
  both rounds" follows from `answeringPlayer = turnIndex % 2` with 24-turn rounds.
- Engine purity is enforced by an audit, and the engine no longer imports even design-system
  types.
- The private card file is git-ignored with an automated check.
- Only one dev dependency was added, with a justification.

**Result: ✅ all gates pass; no violations.**

## Complexity Tracking

No constitution violations to justify.
