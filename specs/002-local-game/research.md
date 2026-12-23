# Research: Run-IQ Local Game

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-23

## R1. Toolchain: reuse feature 001 unchanged

- **Decision**: Reuse the 001 setup exactly
  ([001 research R1–R4, R11](../001-design-system/research.md)): Vite+ `1.11.1` (Vite core
  `8.4.4001`, Vitest `5.1.2`), Node `26.15.1`, pnpm `12.30.1`, React `19.3.1`, TypeScript
  `7.1.2` strict, `@vitejs/plugin-react@6.3.1`, Storybook `11.0.8`, Playwright `1.66.1`, the same
  Dockerfile and `compose.yaml`.
- **Re-check on 2026-12-23**: the registry latest versions are unchanged, except that
  Storybook `11.1.0` and `@vitejs/plugin-react` `6.4.0` are now one day old. We keep the 001 pins
  so that both features share one lockfile. Upgrades are a separate change.
- **Only new dependency**: `axe-core@4.14.1` (dev), see R9.

## R2. Engine architecture

- **Decision**: `src/engine/` is pure TypeScript with no imports from React, the DOM, storage,
  timers, or `src/app/`.
  - The **reducer** is `reduce(state, action) → { ok: true, state } | { ok: false, error }`.
  - A **factory** `createGame({ cards, difficulty, random })` builds the starting state.
  - **Selectors** derive everything else (current player, reader, card, progress, outcome).
  - State is a plain JSON value. Illegal actions return a typed error and leave the input state
    untouched.
- **Rationale**: this follows constitution Principle V literally. A result type instead of
  exceptions makes rejections deterministic and easy to test, and lets the UI treat double taps
  as harmless no-ops (spec edge case).
- **Alternatives considered**:
  - A class-based engine with internal mutation: not serializable, harder to persist.
  - XState: an extra dependency and more abstraction than a 5-phase state machine needs.
  - Throwing on illegal actions: forces try/catch in the UI for normal double-tap cases.

## R3. Injectable randomness

- **Decision**: The engine defines `interface Random { nextInt(maxExclusive: number): number }`
  and ships a pure seeded implementation, `createSeededRandom(seed)` (mulberry32). Production
  randomness, `createCryptoRandom()` using `crypto.getRandomValues` with rejection sampling,
  lives in `src/app/`, so the engine stays free of platform APIs. Shuffling is Fisher–Yates over
  `nextInt`.
- **Rationale**: seeded runs make every test and the 1,000-game simulation (SC-004)
  reproducible. Crypto randomness avoids the modulo bias and weak seeding of `Math.random`.
- **Alternatives considered**: storing a seed in the state and drawing lazily. It works, but
  means persisting RNG progress, which adds state for no benefit (see R4).

## R4. When to deal the memory round

- **Decision**: `createGame` computes **both** deals up front: the quiz order (24 ids) and an
  independent reshuffle of the same 24 ids as the memory order. Turn `i` of a round is answered
  by player `i % 2` and uses `order[i]`, so each player gets 12 cards per round and Spieler 1
  starts both rounds.
- **Rationale**: the reducer stays fully deterministic with no randomness after creation. An
  independent shuffle is statistically identical to dealing at the transition. The hidden
  memory order is never rendered before its turn, so fairness is unaffected (Principle II
  concerns display, not storage).
- **Alternatives considered**: dealing at the transition, which would need a `Random` in the
  reducer or a seed in the state.

## R5. Card validation without a schema library

- **Decision**: A hand-written validator in `src/cards/validate.ts` (pure TypeScript) checks the
  card-file rules ([contracts/card-file.md](./contracts/card-file.md)). It returns *all*
  problems as structured values (`{ code, cardIndex, cardId?, field?, params }`). Two formatters
  turn problems into messages: English for the build output, German for the error screen.
- **Rationale**:
  - About 15 rules over one flat object type is small, so no dependency is needed.
  - Problem codes keep the messages testable and translatable.
  - The same module runs at build time (in the Vite config) and at load time (in the browser).
  - This satisfies "validated against a schema" (Principle IV): the validator *is* the schema,
    with a TypeScript type guard as its output.
- **Alternatives considered**:
  - Zod or Valibot: an extra runtime dependency and English-only default messages.
  - JSON Schema with Ajv: two dependencies, and the substring rules (cue/hint in question) would
    still need custom code.
  - A separate editor JSON Schema file: duplicates the rules. Deferred.

## R6. Choosing the card file and validating at build time

- **Decision**: A small **inline Vite plugin** in `vite.config.ts` (no package) provides the
  virtual module `virtual:run-iq/cards`:
  1. If `cards/private/cards.json` exists, use it. Otherwise use `cards/sample-cards.json`.
  2. Read and `JSON.parse` the file, and run `validateCardFile`.
  3. During `vp build`, if there's a parse error or any problem, **throw** with the English
     report (file, card, rule). This fails the build and the Docker build.
  4. During `vp dev`, never throw. Export `{ source, fileName, raw }` (or `{ parseError }`) so
     the running app shows the German error screen, and watch the file for reloads.
  5. Export `source: 'sample' | 'private'` and the raw data. The app validates it **again on
     load** (Principle IV: "at build time and at load time").
- **Rationale**:
  - Replacement is decided at build time, as the spec assumes.
  - The private file is never imported by a path that git tracks.
  - Bundling keeps the app offline, and validation happens in one shared module.
- **Alternatives considered**:
  - Fetching a JSON file at runtime from `public/`: needs a fallback and a network request, and
    can't fail the build.
  - A `define` constant: no file watching, awkward for large JSON.
  - An in-app file upload: out of scope (spec assumption).

## R7. Private card file stays out of Git

- **Decision**:
  - The private file lives at `cards/private/cards.json`, and `.gitignore` ignores
    `cards/private/*` while re-including `!cards/private/README.md`. The committed README
    explains the format and the privacy rule.
  - An audit test asserts that `git check-ignore` matches `cards/private/cards.json`.
  - `.dockerignore` does **not** exclude the directory, so a locally built image can use the
    private cards. The README and quickstart warn that such an image must not be pushed.
- **Rationale**: follows constitution Principle IV with an automated guard against someone
  editing `.gitignore` by accident.
- **Alternatives considered**:
  - A path outside the repository via an environment variable: more setup for the owner, and
    Docker can't see it without extra mounts.
  - A git pre-commit hook: optional extra protection, can be added later with `vp hooks`.

## R8. Persistence in `localStorage`

- **Decision**: `src/persistence/` saves under the key `run-iq:game` an envelope
  `{ format: 'run-iq-save', version: 1, state }`, where `state` is the engine's `GameState`.
  - It stores card **ids plus a deck fingerprint** (FNV-1a hash of the canonical JSON of the 24
    selected cards), not the card content.
  - On load, `restore(raw, cards)` returns either a usable state or a reason: `corrupt`,
    `version`, `missing-cards`, or `cards-changed`. A failed restore deletes the save.
  - Storage access goes through an injectable `StorageLike` (`getItem`/`setItem`/`removeItem`)
    adapter. Availability is probed once with a write/remove. If storage is unavailable, the
    game runs in memory only and shows a notice.
  - The app saves after **every** state change, the moment the reducer returns.
- **Rationale**:
  - Ids plus a fingerprint satisfy spec FR-021: a changed or missing card file is detected
    rather than silently resumed with different content.
  - The save stays tiny, under 3 KB.
  - The fake storage keeps the tests in Node.
- **Alternatives considered**:
  - Embedding the card content in the save: it would resume even when the card file changed,
    contradicting the spec, and it duplicates private content.
  - IndexedDB: asynchronous and more complex, with no benefit for a few kilobytes.

## R9. UI state, navigation, and tests: no router, no state library

- **Decision**:
  - **No router**: the visible screen is derived from state (`AppState` plus the engine phase),
    at a single URL. The browser back button simply leaves the app, and reopening resumes the
    game (spec edge case).
  - **No state library**: `useReducer` in `App` wraps the engine reducer plus a small app-level
    reducer (loading, card error, start, difficulty, game, quit dialog). Dependencies
    (`cardSource`, `storage`, `random`) are passed as `App` props, and screens receive data and
    callbacks as props.
  - **App tests**: a new Vitest **browser** project `app` (Chromium via
    `vite-plus/test/browser-playwright`, viewports of 320 × 568 and 1440 × 900) renders `<App>`
    with React's `createRoot` and drives it with `page` / `userEvent` from
    `vite-plus/test/browser/context`.
    - It plays full seeded games and simulates reloads by unmounting and remounting with the same
      fake storage.
    - It checks every screen with **`axe-core`** (WCAG 2.2 AA tags) and the same
      overflow and 44 px checks as 001.
- **Rationale**:
  - One URL and fewer than 10 screens don't justify a router.
  - The state lives in one place (the engine plus the save), so a store library would only
    duplicate it.
  - App screens are not shared design-system components, so they are tested **outside
    Storybook**, which the constitution reserves for the design system.
  - `axe-core` is pinned as a direct dev dependency, because pnpm doesn't expose transitive
    packages and the a11y addon can't be used outside Storybook. Version `4.14.1` matches the
    addon's `^4.2.0` range, so the copies are deduplicated.
- **Alternatives considered**:
  - React Router or TanStack Router: no URL-addressable screens are needed.
  - Zustand or Redux: duplicate the engine state.
  - App-screen stories with play functions: would stretch Storybook beyond its
    design-system-only exception.
  - `vitest-browser-react` or Testing Library: extra dependencies for a 10-line render helper.

## R10. Design-system extensions needed by the game

Feature 002 FR-002 requires extending the design system before using anything new. The gaps
found while mapping screens to the 001 components are:

| Extension | Reason | Stories to add |
|-----------|--------|----------------|
| `Notice` component (`info`, `error`), with optional list content | Storage-unavailable notice, "saved game couldn't be resumed", card-file error list | info, error, long list, at 320 px |
| `DifficultySelector`: per-option `disabled` and `description` | Spec US5-4: an unplayable difficulty can't be chosen and the reason is shown | one option disabled with reason, both enabled |
| `PassDeviceScreen`: optional `secondaryAction` | "Spiel beenden" must be reachable from the hand-over screen (US4-1) | with a secondary action |

- **Decision**: implement these in `src/design-system/` with stories and tests, following 001
  conventions, **before** the screens that use them. No other gaps were found: turn, score
  change, transition, and results screens compose existing components.

## R11. Deck selection and cue uniqueness

- **Decision**: `selectDeck(cards, difficulty, random)`:
  1. Filter the cards by difficulty.
  2. Group them by normalized cue (`trim()` + `toLocaleLowerCase('de-CH')`).
  3. Pick one random card per group, shuffle the groups, and take 24.
  4. If there are fewer than 24 groups, return the error `not-enough-cards`.

  `playableDifficulties(cards)` counts the groups per difficulty for the difficulty screen.
- **Rationale**: guarantees FR-006 and FR-027 for any file, including private files with
  duplicate cues, and avoids bias toward duplicated cues.

## R12. Screen-content fairness and resume

- **Decision**:
  - On load, the app calls `resume(state)`. This engine function maps `prompt → handover` and
    keeps the hint and solution flags. It maps `scored → next handover` (or `transition` /
    `finished`), applying the same transition as `CONTINUE`, which is idempotent because the
    judgement was already applied.
  - The `TurnScreen` passes the design-system `QuizCard` only the view its phase allows (see
    001 contracts), so withheld content never reaches the DOM.
- **Rationale**: implements FR-019 and FR-020, and Principle II's "a restored game resumes on a
  screen that does not leak hidden information".
