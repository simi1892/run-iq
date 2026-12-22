<!--
Sync Impact Report
==================
Version change: 1.0.0 → 1.1.0
Bump rationale: MINOR. Adds a scoped, development-only tooling exception (Storybook) and a new
requirement that every shared UI component has stories. No principle or game rule is removed
or redefined; nothing compliant under 1.0.0 becomes non-compliant beyond the new stories rule.

Modified principles:
- VII. Neobrutalist, Accessible Design: added rule that every shared UI component has
  Storybook stories.

Modified sections:
- Technology & Platform Constraints: "Toolchain" bullet now names the Storybook exception;
  new "Storybook (development-only exception)" bullet.
- Quality Gates & Development Workflow: definition of done and reviews now cover stories and
  the absence of Storybook from the production build.

Added sections: none
Removed sections: none

Dependent templates: not modified by this command. Templates read the constitution at
runtime; plan-template.md's "Constitution Check" now also covers the Storybook rules.

Follow-up TODOs: none.
-->

# Run-IQ Constitution

Run-IQ is a local two-player quiz web app inspired by the card game Swiss IQ. Two players share
one device, answer aloud, and judge each other's answers exactly as in the physical game.

## Core Principles

### I. Local-First 1v1 MVP

- The MVP supports exactly two players (1v1) sharing a single device.
- The app MUST NOT require accounts, a backend, a database, or an internet connection at runtime.
  After the static assets are loaded, every feature MUST work offline.
- The app mirrors the card game: the answering player answers aloud; the opponent reveals the
  solution and taps **Correct** or **Wrong**. There MUST be no typed or selected answer input
  by the answering player.
- All user-facing UI text MUST be German using Swiss spelling: the character "ß" MUST NOT appear
  (use "ss"). Code, identifiers, comments, commit messages, and documentation MUST be English.

Rationale: the product's value is the shared, social, table-top feel of the original game. Zero
infrastructure keeps the MVP small, private, and reliable.

### II. Fair Play & Hidden Information

- The answering player MUST NOT be able to see the solution, the answer options, or the memory
  hint before the rules entitle them to it. Hidden information MUST NOT be rendered into the DOM
  (not merely visually hidden) until it is revealed.
- Answer options (quiz round) and the memory hint (memory round) are revealed only after the
  answering player explicitly requests the hint.
- The solution is revealed only by an explicit opponent action, and only then are the
  **Correct** / **Wrong** controls available.
- Every hand-over between players MUST go through a clear "pass the device" screen that shows
  no card content and names the player who receives the device next. Card content for the next
  turn appears only after that player confirms.
- A page reload or restored game MUST resume on a screen that does not leak hidden information.

Rationale: on a shared device the UI is the only thing protecting fairness; a single leak makes
the score meaningless.

### III. Game Rules Are Invariant (NON-NEGOTIABLE)

These rules define the game. They change only through a versioned amendment (see Governance).

- **Start**: each player starts with IQ 100.
- **Turns**: turns alternate strictly between the two players; no player ever takes two
  consecutive turns, including across the transition from quiz round to memory round.
- **Difficulty**: chosen once per game, either *easy* (red) or *difficult* (blue). It applies to
  all cards in that game and cannot change mid-game. Scoring is identical for both difficulties.
- **Quiz round**: 24 unique cards of the chosen difficulty, 12 per player. Only the question is
  shown at first.
  - Correct without hint: **+4**.
  - After requesting the hint (the 3 answer options) and answering correctly: **+2**.
  - Any wrong answer (with or without hint): **−2**.
- **Memory round**: the same 24 cards, reshuffled and dealt randomly, 12 per player, regardless
  of who held them in the quiz round. Only the single-underlined cue (memory cue) is shown at
  first.
  - Correct without hint: **+4**.
  - After requesting the hint (the double-underlined cue, i.e. memory hint) and answering
    correctly: **+2**.
  - Any wrong answer (with or without hint): **−2**.
- Each card is answered exactly once per round; one judgement (Correct or Wrong) ends the turn.
- No other scoring adjustments exist. IQ has no floor or ceiling.
- **End**: after the memory round's 24th turn the game ends. Higher IQ wins; equal IQ is a draw.

Rationale: faithfulness to the card game is the product's core promise; silent rule drift would
break it.

### IV. Content Integrity & Privacy

- Cards MUST live in local data files separate from code and MUST be validated against a schema
  at build time and at load time; invalid content MUST fail loudly, never be silently skipped.
- Each card side MUST have: `id`, `category`, `difficulty`, `question`, exactly 3 `options`,
  exactly 1 correct option, `memoryCue`, `memoryHint`, and an optional `funFact`.
- `memoryCue` and `memoryHint` MUST each be an exact substring of `question`.
- Card `id`s MUST be unique. A single game MUST NOT contain two cards with the same memory cue.
- The card pool for a difficulty MUST contain at least 24 eligible cards, or a game of that
  difficulty cannot start.
- Original Swiss IQ card content is for private use only and MUST NOT be committed to a public
  repository; it MUST be excluded via `.gitignore` or kept outside the repository. The repository
  ships only original sample cards, sufficient to play a full game at each difficulty.

Rationale: data-driven, validated content keeps the engine generic and testable, and the privacy
rule protects third-party copyright.

### V. Pure, Serializable Game Engine

- The game engine MUST be pure TypeScript with no dependency on React, the DOM, browser APIs,
  storage, or timers.
- Game state MUST be a plain, JSON-serializable value. State changes happen only through
  explicit, typed actions processed by a pure reducer-style function `(state, action) → state`.
- Randomness (shuffling, dealing) MUST be injected (e.g. a seeded RNG or shuffle function) so
  every game is reproducible in tests.
- Illegal actions (wrong player, wrong phase, judging before reveal, etc.) MUST be rejected
  deterministically and MUST NOT corrupt state.
- The UI persists the running game state to local browser storage after every action so a page
  reload does not lose the game; persisted state MUST be versioned and validated on load.

Rationale: a pure, serializable engine is trivially testable and is the only preparation needed
for future multi-device play.

### VI. Test-First Engine (NON-NEGOTIABLE)

- Engine tests MUST be written before the engine code they cover, and MUST fail before
  implementation (red → green → refactor).
- Engine tests MUST cover at minimum: every scoring path (+4, +2, −2 with and without hint, in
  both rounds), strict turn order, the quiz → memory transition (reshuffle and redeal), the
  memory → game-end transition, win/loss/draw outcomes, card uniqueness, unique cues per game,
  and rejection of illegal actions.
- Content validation (schema, substring rules, uniqueness) MUST be covered by tests.

Rationale: the rules are the product; tests are the executable form of Principle III.

### VII. Neobrutalist, Accessible Design

- Visual style: flat saturated colors, thick black borders, hard offset shadows with no blur,
  bold oversized typography, square or slightly rounded corners. Gradients, blur, and glass
  effects MUST NOT be used.
- Buttons MUST visibly "press down" into their shadow when tapped (offset shadow collapses and
  the element shifts by the shadow offset).
- Cards echo the real game: red for easy, blue for difficult, with a yellow category label. The
  difficulty MUST also be shown as text ("Einfach" / "Schwierig" or equivalent).
- Colors, borders, shadows, radii, typography, and spacing MUST be defined once as design tokens
  and reused; hard-coded one-off values are not allowed in components.
- All text MUST meet WCAG 2.2 AA contrast or better. Every interactive element MUST have a clearly
  visible focus state. Animations and transitions MUST be reduced or disabled when the user
  prefers reduced motion.
- Mobile-first layout with large tap targets (at least 44 × 44 CSS px). Color MUST never be the
  only signal: difficulty, correctness, and the active player are always also conveyed by text
  or icon.
- Every shared UI component (any reusable design-system component, as opposed to a one-off
  screen) MUST have Storybook stories covering its meaningful variants and states, such as both
  difficulties, pressed, focused, and disabled where applicable.

Rationale: a bold, tactile look recreates the card-game feel, while accessibility rules keep it
usable for everyone at the table.

### VIII. Simplicity & Scope Discipline

- Prefer the simplest solution that satisfies the spec. Complexity MUST be justified in the plan.
- Future phases MUST NOT be built early. Phase 2 (two players on two devices, talking over
  FaceTime outside the app) and Phase 3 (embedded video calls, e.g. Jitsi) are out of scope for
  the MVP. The only permitted preparation is the clean, serializable engine of Principle V.
- No networking, sync, multiplayer transport, or video code may be added before a phase is
  explicitly started via a constitution amendment or a new spec.

Rationale: a finished, correct MVP beats a half-built platform.

## Technology & Platform Constraints

- **Toolchain**: Vite+ (`vp` CLI) is the only toolchain. Use `vp dev`, `vp check`, `vp test`,
  and `vp build`; no parallel build, lint, format, or test tools may be introduced. The single
  approved exception is Storybook, under the conditions below.
- **Storybook (development-only exception)**: Storybook is approved solely for developing and
  documenting the design system. It MUST be a dev dependency only. Storybook code, stories, and
  addons MUST NOT be imported by app code and MUST NOT appear in the `vp build` output or the
  production Docker image. Story files are TypeScript and MUST pass `vp check`. This exception
  does not extend to any other tool; additional Storybook addons follow the dependency rule below.
- **Language & UI**: TypeScript in strict mode; React for the UI. `any` and non-null assertions
  require an inline justification.
- **Dependencies**: keep them minimal. Every new runtime or dev dependency MUST be justified in
  the plan (purpose, why the platform or existing code is insufficient, size impact). Versions
  MUST be pinned via the lockfile.
- **Persistence**: local browser storage only (see Principle V). No remote services.
- **Docker**: `docker compose up` MUST start the app locally. The Dockerfile MUST use a
  multi-stage build that builds with the official Vite+ image and serves the static output from
  a minimal static web server image, following the current Vite+ Docker guide
  (https://viteplus.dev/guide/docker). All base images MUST be pinned to exact versions (tag or
  digest); `latest` is not allowed.

## Quality Gates & Development Workflow

- **Definition of done**: a feature is done only when all of the following pass: `vp check`,
  `vp test`, `vp build`, and the Docker build (`docker compose build`). A feature that adds or
  changes a shared UI component is done only when that component's stories are added or updated.
- **Engine first**: engine work follows Principle VI; UI work starts only on top of a tested
  engine API.
- **Spec Kit flow**: features go through specify → plan → tasks → implement. Every plan MUST
  contain a "Constitution Check" that evaluates each principle (I–VIII) and the constraints above,
  and records any justified deviation; unjustified violations block the plan.
- **Reviews**: every change MUST be reviewed for fairness leaks (Principle II), rule fidelity
  (Principle III), content privacy (Principle IV), Swiss German UI text (Principle I), story
  coverage of shared UI components (Principle VII), and absence of Storybook from the
  production build.
- **Accessibility check**: UI changes MUST be verified on a mobile viewport, with keyboard focus,
  and with reduced motion enabled.

## Governance

- This constitution supersedes all other project practices and guidance. Where a spec, plan, or
  task conflicts with it, the constitution wins until it is amended.
- **Game-rule amendments**: the rules in Principle III change only through an explicit,
  versioned amendment to this document that states the old rule, the new rule, the rationale,
  and the required engine test changes. Engine tests MUST be updated in the same change.
- **Other amendments**: any change is made by editing this file in a dedicated commit, with a
  Sync Impact Report describing the change and its effect on specs, plans, and templates.
- **Versioning** (semantic):
  - MAJOR: removal or backward-incompatible redefinition of a principle or game rule.
  - MINOR: a new principle or section, or materially expanded guidance.
  - PATCH: clarifications, wording, and typo fixes without semantic change.
- **Compliance**: every plan includes a Constitution Check; every review verifies compliance.
  Deviations require a written justification in the plan's complexity tracking.

**Version**: 1.1.0 | **Ratified**: 2026-12-22 | **Last Amended**: 2026-12-22
