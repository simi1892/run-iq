---

description: "Task list for the Run-IQ local game"
---

# Tasks: Run-IQ Local Game

**Input**: Design documents from `/specs/002-local-game/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/engine.md](./contracts/engine.md),
[contracts/card-file.md](./contracts/card-file.md),
[contracts/persistence-and-screens.md](./contracts/persistence-and-screens.md),
[quickstart.md](./quickstart.md)

**Requires**: feature 001 tasks complete through Phase 7 (all components and layout helpers),
see [../001-design-system/tasks.md](../001-design-system/tasks.md).

**Tests**: requested (user: "tests before implementation"; constitution Principle VI makes
engine tests first non-negotiable). Every test task in a phase is written first and must fail
before the implementation tasks of that phase.

- `unit` project: engine, cards, persistence, audits.
- `app-mobile` and `app-desktop` projects: browser flow tests with axe.
- Design-system extensions are tested by their stories (001 convention).

**Organization**: phases follow the spec's user stories (US1–US5). Every phase ends with a **Run**
line.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on incomplete tasks)
- **[Story]**: US1–US5; none for Setup, Foundational, and Polish

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: the new dependency, the git-ignored private card location, the browser test
project for app screens, and the audits.

- [ ] T001 Add the pinned devDependency `axe-core@4.14.1` and run `vp install` (package.json, pnpm-lock.yaml)
- [ ] T002 [P] Add `cards/private/*` and `!cards/private/README.md` to .gitignore, and create cards/private/README.md (English) in .gitignore and cards/private/README.md. The README explains:
  - that `cards.json` here replaces the samples;
  - the format v1 (link to specs/002-local-game/contracts/card-file.md);
  - "never commit this file";
  - "Docker images built while this file exists contain it: do not push them".
- [ ] T003 [P] Write tests/audit/engine-purity.audit.test.ts in tests/audit/engine-purity.audit.test.ts:
  - every import in `src/engine/**/*.ts` (excluding `__tests__`) is a relative path inside
    `src/engine/`;
  - no identifiers `window`, `document`, `localStorage`, `setTimeout`, `setInterval`, or
    `Math.random`;
  - no `react` or `design-system` strings.
- [ ] T004 [P] Write tests/audit/private-cards.audit.test.ts asserting that `git check-ignore -q cards/private/cards.json` exits 0 and `git check-ignore -q cards/private/README.md` exits 1 in tests/audit/private-cards.audit.test.ts
- [ ] T005 [P] Extend tests/audit/copy.audit.test.ts to also scan cards/sample-cards.json for "ß" (skip if the file doesn't exist yet) in tests/audit/copy.audit.test.ts
- [ ] T006 Add test projects `app-mobile` (viewport 320×568) and `app-desktop` (1440×900) to `test.projects` in vite.config.ts: `extends: true`, browser mode with `playwright()` from `vite-plus/test/browser-playwright`, headless chromium, include `src/app/**/*.browser.test.tsx`
- [ ] T007 [P] Create the render helper in src/app/__tests__/render.tsx: `render(ui)` mounts with `createRoot` inside React `act` into a fresh container, returns `{ container, unmount, rerender }`, with automatic cleanup `afterEach`
- [ ] T008 [P] Create check helpers in src/app/__tests__/checks.ts:
  - `expectNoA11yViolations()` runs `axe-core` with tags `wcag2a`, `wcag2aa`, `wcag21aa`,
    `wcag22aa` and fails listing the violations;
  - `expectNoHorizontalOverflow()`;
  - `expectTapTargets()` (≥ 44×44 px for buttons, inputs, and radios);
  - `expectAbsent(text)` (fails if `document.body.innerHTML` contains `text`).
- [ ] T009 Write the smoke test src/app/__tests__/smoke.browser.test.tsx, which renders `<Screen><h1>Run-IQ</h1></Screen>` from the design system and runs all checks from T008 (src/app/__tests__/smoke.browser.test.tsx)

**Checkpoint**: infrastructure is ready; audits pass vacuously (no engine yet).

**Run**: `vp test` (unit + app-mobile + app-desktop + storybook) · `git status` shows nothing for
`cards/private/cards.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: engine primitives (types, randomness, deck) and the complete card pipeline
(validator, messages, file selection, build-time check, load-time check, 48 sample cards). Every
story needs cards and the deck.

**⚠️ CRITICAL**: no user-story work starts before this phase is complete.

### Tests first (must fail before T018)

- [ ] T010 [P] Create the engine test fixtures in src/engine/__tests__/fixtures.ts:
  - `makeCard(overrides)` with valid defaults satisfying every card rule;
  - `pool(n, difficulty)` with distinct cues;
  - `poolWithDuplicateCues()` (30 easy cards, only 20 distinct normalized cues);
  - `mixedCasePool()` (cues differing only by case and spaces).
- [ ] T011 [P] Write src/engine/__tests__/random.test.ts in src/engine/__tests__/random.test.ts:
  - `createSeededRandom(seed)` is deterministic for the same seed;
  - `nextInt(n)` is always in `0 ≤ x < n`;
  - `shuffle` returns a new array that is a permutation of the input, leaves the input
    unchanged, and yields different orders for different seeds.
- [ ] T012 [P] Write src/engine/__tests__/deck.test.ts in src/engine/__tests__/deck.test.ts:
  - `normalizeCue` is `trim()` + `toLocaleLowerCase('de-CH')`;
  - `playableDifficulties` is playable iff `distinctCues ≥ 24`;
  - `selectDeck` returns 24 distinct ids with pairwise distinct normalized cues (including
    from `poolWithDuplicateCues` + extra cards);
  - `selectDeck` returns `{ ok: false, code: 'not-enough-cards', available }` with fewer than
    24 distinct cues;
  - `deckFingerprint` is stable for equal input and changes when any field or the order
    changes.
- [ ] T013 [P] Write src/cards/__tests__/validate.test.ts in src/cards/__tests__/validate.test.ts. A minimal valid file passes and returns typed cards. Then add one failing fixture per problem code from contracts/card-file.md:
  - `json-syntax` is handled by the source; here use `file-shape`;
  - `card-shape`, `unknown-field`, `missing-field`, `wrong-type`;
  - `id-empty`, `id-duplicate`, `difficulty-invalid`;
  - `length` for "category 1–30, question 1–300, each option 1–80";
  - `options-count` ("Exactly 3"), `options-duplicate`, `correct-index` ("0, 1, or 2");
  - `cue-not-in-question`, `hint-not-in-question`, `fun-fact-empty`.

  A file with 3 broken cards reports all problems, not only the first.
- [ ] T014 [P] Write src/cards/__tests__/messages.test.ts: `formatProblemDe` and `formatProblemEn` return the exact messages from contracts/card-file.md for every code, including `no-playable-difficulty`, and no German message contains "ß" (src/cards/__tests__/messages.test.ts)
- [ ] T015 [P] Write src/cards/__tests__/source.test.ts for `resolveCardSource({ root, mode, fs })` with an injected fake fs in src/cards/__tests__/source.test.ts:
  - if `cards/private/cards.json` exists, `source: 'private'`; otherwise `source: 'sample'`;
  - in mode `build`, a JSON syntax error throws "Run-IQ cards: {file}: Invalid JSON at line
    {line}, column {column}";
  - in mode `build`, rule problems throw a report with one line per problem naming the file,
    card id or position, and rule;
  - in mode `serve`, it never throws: it returns `{ raw }` or `{ parseError: { message, line, column } }`.
- [ ] T016 [P] Write src/cards/__tests__/sample-cards.test.ts in src/cards/__tests__/sample-cards.test.ts:
  - `cards/sample-cards.json` validates with no problems;
  - exactly 24 `easy` and 24 `difficult` cards;
  - pairwise distinct normalized cues within each difficulty;
  - unique ids across the file;
  - `playableDifficulties` is true for both.
- [ ] T017 Run `vp test` and confirm T011–T016 fail (modules missing) (src/engine/__tests__/, src/cards/__tests__/)

### Implementation

- [ ] T018 Create src/engine/types.ts from data-model.md in src/engine/types.ts:
  - `Card` with: `id` "Non-empty, unique in the file"; `category` "1–30 characters";
    `difficulty: 'easy' | 'difficult'`; `question` "1–300 characters"; `cue` and `hint`
    "Non-empty, exact substring of `question`"; `options: [string, string, string]` "Exactly 3,
    non-empty, at most 80 characters each, pairwise distinct"; `correctIndex: 0 | 1 | 2`;
    `funFact?` "Non-empty when present".
  - `CardId`, `Difficulty`, `PlayerIndex`, `Round`, `Phase`, `Delta`, `GameState`, `Action`,
    `EngineError`, and `CardView` (the union mirroring the design-system `QuizCard` props).
- [ ] T019 [P] Implement `Random`, `createSeededRandom` (mulberry32), and `shuffle` (Fisher–Yates) in src/engine/random.ts
- [ ] T020 [P] Implement `normalizeCue`, `playableDifficulties`, `selectDeck` (group by normalized cue, pick one random card per group, shuffle the groups, take 24), and `deckFingerprint` (FNV-1a hex over canonical JSON of the cards in order) in src/engine/deck.ts
- [ ] T021 Create src/engine/index.ts re-exporting the types, random, and deck APIs (src/engine/index.ts)
- [ ] T022 [P] Implement `validateCardFile(raw) → { ok: true; cards: Card[] } | { ok: false; problems: CardProblem[] }`, collecting all problems per contracts/card-file.md (`format: "run-iq-cards"`, `version: 1`, the nine allowed fields), in src/cards/validate.ts
- [ ] T023 [P] Implement `formatProblemDe` and `formatProblemEn` with the exact strings from contracts/card-file.md (cards are shown 1-based) in src/cards/messages.ts
- [ ] T024 Implement `resolveCardSource({ root, mode, fs })` in src/cards/source.ts (pure apart from the injected fs) per T015
- [ ] T025 Add the inline Vite plugin `run-iq-cards` to vite.config.ts in vite.config.ts:
  - resolve `virtual:run-iq/cards` and, in `load`, call `resolveCardSource` with the real
    `node:fs` and mode `build` or `serve` from `configResolved`;
  - `addWatchFile` for both card paths;
  - export `{ source, fileName, raw }` or `{ source, fileName, parseError }` as the default
    export.
- [ ] T026 [P] Declare the module `virtual:run-iq/cards` with its exported type in src/cards/virtual-cards.d.ts
- [ ] T027 Implement `loadCardSet(module) → { ok: true; cardSet: CardSet } | { ok: false; fileName; problems }` in src/cards/load.ts:
  - validate again at load time;
  - build `byId`;
  - map `parseError` to a `json-syntax` problem;
  - add `no-playable-difficulty` when neither difficulty is playable.
- [ ] T028 Write 48 original German sample cards in cards/sample-cards.json in format v1:
  - 24 `easy` and 24 `difficult`, varied categories (Geografie, Natur, Geschichte, Sport,
    Kultur, Wissenschaft, Schweiz, Alltag);
  - Swiss spelling, no "ß";
  - cue and hint are exact substrings of the question, with distinct cues per difficulty;
  - 3 distinct options each; about half with `funFact`;
  - nothing taken from Swiss IQ cards.
- [ ] T029 Run `vp test` (T011–T016 green) and `vp build` (succeeds). Then copy the samples to `cards/private/cards.json`, break one cue, confirm `vp build` fails with the English report, and delete the private file (cards/, vite.config.ts).

**Checkpoint**: cards are validated at build and load time; the engine primitives are tested.

**Run**: `vp test` · `vp build` (fails loudly with a broken private file)

---

## Phase 3: User Story 1 – Play the quiz round (Priority: P1) 🎯 MVP

**Goal**: start a game, choose the difficulty, and play all 24 quiz turns (hand-over, prompt,
hint on request, solution, judgement, score change), ending on the transition screen.

**Independent Test**: play 24 quiz turns with a mix of hint and no-hint, correct and wrong;
check every score change and the strict turn order (Spieler 1 first).

### Tests for User Story 1 (write first, must fail)

- [ ] T030 [P] [US1] Write src/engine/__tests__/game.test.ts in src/engine/__tests__/game.test.ts:
  - E1: `createGame` returns IQ `[100, 100]`, the difficulty, phase `handover`, round
    `quiz`, and `turnIndex` 0;
  - E2 (quiz part): `deck.quiz` has 24 distinct ids with distinct normalized cues, 12 at even
    and 12 at odd indexes;
  - E3: the same seed gives a deep-equal state;
  - `createGame` passes through `not-enough-cards`.
- [ ] T031 [P] [US1] Write src/engine/__tests__/turn-order.test.ts (E4 quiz): `answeringPlayer` is 0 at turn 0 and alternates every turn, and `readerPlayer` is always the other player (src/engine/__tests__/turn-order.test.ts)
- [ ] T032 [P] [US1] Write src/engine/__tests__/scoring.test.ts (E5 quiz): correct without hint gives `+4`, correct after `SHOW_HINT` gives `+2`, wrong without hint gives `−2`, wrong with hint gives `−2`; `lastChange` is set only in `scored`; `iq[p] = 100 + Σ deltas` (src/engine/__tests__/scoring.test.ts)
- [ ] T033 [P] [US1] Write src/engine/__tests__/illegal-actions.test.ts in src/engine/__tests__/illegal-actions.test.ts:
  - E6: `SHOW_HINT` after `SHOW_SOLUTION` and a second `SHOW_HINT` are rejected; `JUDGE`
    before the solution and a second `JUDGE` are rejected; `CONTINUE` in `handover` or
    `prompt` is rejected; `CONFIRM_HANDOVER` in `prompt` is rejected;
  - E7: every rejection returns `ILLEGAL_ACTION` and the input state is deep-equal to before
    (compare a `structuredClone` taken before the action).
- [ ] T034 [P] [US1] Write src/engine/__tests__/card-view.test.ts (E13 quiz rows) in src/engine/__tests__/card-view.test.ts:
  - `prompt` with no hint gives `question` (no `options` key);
  - with hint, `question-options` (no `correctIndex` or `funFact`);
  - with solution, `solution`;
  - `scored` gives `solution`;
  - `handover` and `transition` give `null`.
- [ ] T035 [P] [US1] Write src/engine/__tests__/serialization.test.ts (E11): `JSON.parse(JSON.stringify(s))` deep-equals `s` after every action of a scripted quiz round, and no value is `undefined`, a function, or a class instance (src/engine/__tests__/serialization.test.ts)
- [ ] T036 [P] [US1] Write src/app/__tests__/cryptoRandom.test.ts: `nextInt(n)` stays in range for n in {1, 2, 24, 1000} over 10,000 draws, and the implementation uses `crypto.getRandomValues` with rejection sampling (spy) (src/app/__tests__/cryptoRandom.test.ts)
- [ ] T037 [P] [US1] Write src/app/__tests__/appReducer.test.ts: `start → difficulty` ("Neues Spiel"), `difficulty → start` ("Zurück"), `difficulty → game` with a seeded `createGame`, and an engine rejection keeps the AppState identical (src/app/__tests__/appReducer.test.ts)
- [ ] T038 [US1] Write src/app/__tests__/quiz-round.browser.test.tsx with fixture cards and a seeded random (src/app/__tests__/quiz-round.browser.test.tsx), covering spec US1 scenarios 1–11:
  - the start screen shows "Run-IQ" and "Neues Spiel";
  - "Spiel starten" is disabled until a difficulty is chosen;
  - the hand-over says "Gib das Gerät an Spieler 2 weiter." and "Spieler 2 liest vor, Spieler 1
    antwortet.", and `expectAbsent` holds for the question text;
  - the turn shows only the question, with `expectAbsent` for every option and the funFact;
  - "Hinweis zeigen" shows A/B/C without "Richtig";
  - "Lösung zeigen" marks the correct option and hides "Hinweis zeigen";
  - "+4", "+2", and "−2" are shown on the score-change screen;
  - a double click on "Richtig" changes the IQ once;
  - after turn 24 and "Weiter", "Quizrunde beendet" appears;
  - focus is on the `h1` after each screen change;
  - `expectNoA11yViolations`, `expectNoHorizontalOverflow`, and `expectTapTargets` pass on
    every screen.

### Implementation for User Story 1

- [ ] T039 [US1] Implement `createGame` (selectDeck → `shuffle` for `deck.quiz` and an independent `shuffle` for `deck.memory` → fingerprint → initial state) and `reduce` in src/engine/game.ts. Cover the transition-table rows for `handover`, `prompt` (`SHOW_HINT`, `SHOW_SOLUTION`, `JUDGE` with `delta = correct ? (hintShown ? 2 : 4) : -2`), and `scored → CONTINUE` (next `handover`, or `transition` at `turnIndex = 23` in quiz). Reject everything else with `ILLEGAL_ACTION`.
- [ ] T040 [US1] Implement `answeringPlayer`, `readerPlayer`, `currentCardId`, `cardProgress` (`{ number: floor(turnIndex / 2) + 1, total: 12 }`), and `cardView` (quiz rows plus `solution`, with `markings: { cue, hint }` in question views) in src/engine/selectors.ts, and export them from src/engine/index.ts
- [ ] T041 [P] [US1] Implement `createCryptoRandom()` with `crypto.getRandomValues` and rejection sampling in src/app/cryptoRandom.ts
- [ ] T042 [P] [US1] Create the German UI strings from contracts/persistence-and-screens.md (start, difficulty, hand-over, turn, score change, transition) as typed functions or constants in src/app/copy.ts
- [ ] T043 [US1] Implement `AppState` and `appReducer` (`NEW_GAME`, `BACK`, `START_GAME { difficulty }`, `ENGINE { action }` delegating to `reduce` and ignoring `ok: false`) in src/app/appReducer.ts
- [ ] T044 [P] [US1] Implement src/app/screens/StartScreen.tsx (Screen, Stack, `h1` "Run-IQ", explanation, Button "Neues Spiel") and src/app/screens/DifficultyScreen.tsx (DifficultySelector, Buttons "Spiel starten" disabled until chosen, "Zurück") in src/app/screens/
- [ ] T045 [P] [US1] Implement src/app/screens/HandoverScreen.tsx: PassDeviceScreen with `playerName` "Spieler {reader}", message "Spieler {reader} liest vor, Spieler {answering} antwortet.", and confirm dispatching `CONFIRM_HANDOVER` (src/app/screens/HandoverScreen.tsx)
- [ ] T046 [P] [US1] Implement src/app/screens/TurnScreen.tsx in src/app/screens/TurnScreen.tsx:
  - TurnBanner (answering player, round, progress) and ScoreBoard (`activePlayer` =
    answering);
  - QuizCard rendered **only** from `cardView(state, card)`;
  - Button "Hinweis zeigen" only while `!hintShown && !solutionShown`, and Button "Lösung
    zeigen" only while `!solutionShown`;
  - JudgeControls only when `solutionShown`.
- [ ] T047 [P] [US1] Implement src/app/screens/ScoreChangeScreen.tsx: ScoreBoard with `lastChange`, the line "Richtig ohne Hinweis: +4" / "Richtig mit Hinweis: +2" / "Falsch: −2", QuizCard `solution`, and Button "Weiter" (src/app/screens/ScoreChangeScreen.tsx)
- [ ] T048 [P] [US1] Implement src/app/screens/TransitionScreen.tsx with `h1` "Quizrunde beendet", ScoreBoard, and the text "Als Nächstes: Gedächtnisrunde" (the "Weiter" button follows in US2) (src/app/screens/TransitionScreen.tsx)
- [ ] T049 [US1] Implement `useFocusHeading()` (focus the screen's `h1` with `tabIndex={-1}` on screen change) in src/app/useFocusHeading.ts
- [ ] T050 [US1] Implement src/app/App.tsx with props `{ cardModule, random }`:
  - `loadCardSet` on mount; on failure, a plain fallback `h1` "Kartendatei ungültig" (full
    screen in US5);
  - `useReducer(appReducer)`;
  - render the screen per data-model "Screen mapping".
- [ ] T051 [US1] Wire src/main.tsx to render `<App cardModule={cards} random={createCryptoRandom()} />`, importing `virtual:run-iq/cards` and `./design-system/global.css`, replacing the 001 placeholder (src/main.tsx)

**Checkpoint**: US1 is complete; the quiz round is playable end to end.

**Run**: `vp test` · `vp dev` → play 24 quiz turns on a phone-sized viewport · `docker compose up app`

---

## Phase 4: User Story 2 – Memory round and result (Priority: P1)

**Goal**: transition, then 24 memory turns (cue only, hint on request), then results with
the winner or a draw, then a new game.

**Independent Test**: play a full game; the memory round uses the same 24 cards, 12 per player;
scoring matches; the result is correct.

### Tests for User Story 2 (write first, must fail)

- [ ] T052 [P] [US2] Write src/engine/__tests__/transitions.test.ts (E8): after quiz turn 23 is judged, `CONTINUE` gives `transition` with `round = quiz` and `turnIndex = 23`; `CONTINUE` from `transition` gives the memory `handover` at `turnIndex` 0; after memory turn 23, `CONTINUE` gives `finished`; every action in `finished` is rejected (src/engine/__tests__/transitions.test.ts)
- [ ] T053 [P] [US2] Write src/engine/__tests__/memory.test.ts in src/engine/__tests__/memory.test.ts:
  - E2 (memory part): `deck.memory` is the same set as `deck.quiz`, in an independent order;
  - E5 (memory): +4, +2, −2 with and without hint;
  - E13 (memory rows): `memory-cue` has only `cue` (no `question`, `hint`, or `options` keys),
    `memory-hint` has `cue` and `hint`, and the solution is `solution`.
- [ ] T054 [P] [US2] Extend src/engine/__tests__/turn-order.test.ts with E4 across rounds: player 0 answers memory turn 0, and the answering player of quiz turn 23 (player 1) differs from memory turn 0, so there are never two consecutive turns (src/engine/__tests__/turn-order.test.ts)
- [ ] T055 [P] [US2] Write src/engine/__tests__/outcome.test.ts (E9): `outcome` is `null` unless finished; the higher IQ is the winner for player 0 and for player 1; equal IQ is `draw` (src/engine/__tests__/outcome.test.ts)
- [ ] T056 [P] [US2] Write src/engine/__tests__/simulation.test.ts (E12, SC-004) in src/engine/__tests__/simulation.test.ts:
  - 1,000 seeded games with random valid actions;
  - after every action, all four data-model invariants hold, plus a JSON round trip;
  - each game uses 24 distinct cards with distinct cues, the memory set equals the quiz set,
    each player gets 12 per round, and no consecutive turns occur;
  - runtime under 5 s.
- [ ] T057 [US2] Write src/app/__tests__/full-game.browser.test.tsx with a seeded game and scripted judgements in src/app/__tests__/full-game.browser.test.tsx:
  - the transition shows both IQs and "Weiter";
  - the first memory hand-over shows "Die Gedächtnisrunde beginnt." and names Spieler 2 as
    reader;
  - the memory turn shows only the cue (`expectAbsent` for the question, hint, and options);
  - "Hinweis zeigen" shows the hint;
  - the solution shows the question and the correct option;
  - the results show "Spieler 1 gewinnt" for one script and "Unentschieden" for a
    draw-producing script;
  - "Neues Spiel" leads to the difficulty screen;
  - a11y, overflow, and tap checks pass on each new screen.

### Implementation for User Story 2

- [ ] T058 [US2] Extend `reduce` with the transition-table rows `transition → CONTINUE → handover` (`round = memory`, `turnIndex = 0`) and `scored → CONTINUE → finished` (`turnIndex = 23`, `round = memory`) in src/engine/game.ts
- [ ] T059 [US2] Extend `cardView` with the memory rows (`memory-cue`, `memory-hint`, `solution`) and add `outcome` in src/engine/selectors.ts (exported from src/engine/index.ts)
- [ ] T060 [P] [US2] Add the prefix message "Die Gedächtnisrunde beginnt." for memory turn 0 in src/app/screens/HandoverScreen.tsx
- [ ] T061 [P] [US2] Add Button "Weiter" dispatching `CONTINUE` in src/app/screens/TransitionScreen.tsx
- [ ] T062 [P] [US2] Implement src/app/screens/ResultsScreen.tsx: ScoreBoard with `result` from `outcome`, and Button "Neues Spiel" (src/app/screens/ResultsScreen.tsx)
- [ ] T063 [US2] Add `NEW_GAME` from `finished` (→ `difficulty`) to src/app/appReducer.ts and map phase `finished` to ResultsScreen in src/app/App.tsx (src/app/appReducer.ts, src/app/App.tsx)

**Checkpoint**: US1 + US2 make the complete MVP game.

**Run**: `vp test` · `vp dev` → play a full 48-turn game · `docker compose up app`

---

## Phase 5: User Story 3 – Resume after reload (Priority: P2)

**Goal**: save after every action; a reload resumes safely at a hand-over; unrestorable saves
are discarded with an explanation; missing storage shows a notice.

**Independent Test**: reload at each point of a turn, at the transition, and at the results;
the state is identical and nothing leaks.

### Tests for User Story 3 (write first, must fail)

- [ ] T064 [P] [US3] Write src/design-system/components/Notice/Notice.stories.tsx in src/design-system/components/Notice/Notice.stories.tsx:
  - stories: Info, Error, ErrorWithList (8 items), LongText;
  - play: Info has `role="status"` and Error has `role="alert"`;
  - play: each has an icon plus a text label ("Hinweis" / "Fehler"), not only color;
  - play: the list items render.
- [ ] T065 [P] [US3] Write src/engine/__tests__/resume.test.ts (E10): `prompt` → `handover` keeping `hintShown` and `solutionShown`; `scored` → the same result as `CONTINUE` (including → `transition` and → `finished`); `handover`, `transition`, and `finished` are unchanged; `resume(resume(s))` deep-equals `resume(s)` (src/engine/__tests__/resume.test.ts)
- [ ] T066 [P] [US3] Write src/engine/__tests__/is-game-state.test.ts: `isGameState` accepts every state reachable in a seeded game and rejects missing fields, wrong `schemaVersion`, `deck.quiz` length ≠ 24, an invalid `phase`, and non-integer `iq` (src/engine/__tests__/is-game-state.test.ts)
- [ ] T067 [P] [US3] Write src/persistence/__tests__/storage.test.ts with a fake `StorageLike` and a throwing storage in src/persistence/__tests__/storage.test.ts:
  - P1: save then load gives `ok` with `resume(state)`;
  - P2: a missing key gives `none`;
  - P3: invalid JSON, a wrong `format`, or a failed guard gives `corrupt`, and a different
    version gives `version`; both remove the key;
  - P4: an unknown id gives `missing-cards`, and a changed card content gives
    `cards-changed`; both remove the key;
  - P5: `probeStorage` returns false for the throwing storage, and `save` returns false
    without throwing.
- [ ] T068 [US3] Write src/app/__tests__/reload.browser.test.tsx in src/app/__tests__/reload.browser.test.tsx. Simulate a reload by unmounting and rendering a new `<App>` with the same fake storage:
  - reload at the quiz hand-over, the prompt, prompt + hint, prompt + solution, score change,
    transition, memory prompt + hint, and results;
  - after the reload, the hand-over appears first (except transition and results), with
    `expectAbsent` for the card content before confirming;
  - after confirming, the hint and solution state are identical and the IQs are unchanged;
  - a reload during score change doesn't apply the judgement twice;
  - corrupted, version, missing-cards, and cards-changed saves show the start-screen notice
    "Das gespeicherte Spiel konnte nicht fortgesetzt werden.";
  - with an unavailable storage, the notice "Speichern nicht möglich: Ein Neuladen beendet das
    Spiel." appears and the game is still playable;
  - P6: the storage holds the latest state after every action.

### Implementation for User Story 3

- [ ] T069 [US3] Implement src/design-system/components/Notice/Notice.tsx and Notice.module.css in src/design-system/components/Notice/:
  - `variant: 'info' | 'error'`, `title`, `children` (text or list);
  - info uses `role="status"` and error uses `role="alert"`;
  - icon `info` or `alert` plus a visible label;
  - border, shadow, and tokens only.

  Export it from src/design-system/index.ts.
- [ ] T070 [P] [US3] Implement `resume(state)` per the data-model rules in src/engine/game.ts, and `isGameState(value)` (structural check of every `GameState` field and invariant 1 lengths) in src/engine/guards.ts; export both from src/engine/index.ts
- [ ] T071 [US3] Implement `StorageLike`, `SAVE_KEY = 'run-iq:game'`, `probeStorage`, `save` (envelope `{ format: 'run-iq-save', version: 1, state }`), `load(storage, cardSet)` (guard → ids exist in `cardSet.byId` → recomputed `deckFingerprint` equals `state.deckFingerprint` → `resume`; on failure remove the key and return the reason), and `clear` in src/persistence/storage.ts
- [ ] T072 [US3] Extend src/app/App.tsx and src/app/appReducer.ts with the `storage` prop (src/app/App.tsx, src/app/appReducer.ts):
  - on mount, `probeStorage`;
  - `load` gives either a `game` AppState (resumed) or `start` with
    `notice: 'resume-failed'` (except for `none`);
  - `save` after `START_GAME` and every successful engine action (P6);
  - `clear` on "Neues Spiel" from results.
- [ ] T073 [P] [US3] Show the Notice on StartScreen for `resume-failed`, and on StartScreen and HandoverScreen when `storageAvailable === false`, using the strings from src/app/copy.ts (src/app/screens/StartScreen.tsx, src/app/screens/HandoverScreen.tsx)
- [ ] T074 [US3] Pass the storage in src/main.tsx: `window.localStorage` accessed inside try/catch, or `undefined` if access throws (src/main.tsx)

**Checkpoint**: US3 is complete; reloads are safe.

**Run**: `vp test` · `vp dev` → reload mid-turn (hint shown) → hand-over → hint still shown ·
`vp run storybook` → "Komponenten/Notice"

---

## Phase 6: User Story 4 – Quit with confirmation (Priority: P2)

**Goal**: "Spiel beenden" on every in-game screen opens a confirmation dialog; cancel changes
nothing; confirm deletes the save and returns to start.

**Independent Test**: from each in-game screen, cancel (game unchanged), then confirm (start
screen, and a reload stays on start).

### Tests for User Story 4 (write first, must fail)

- [ ] T075 [P] [US4] Add the story WithSecondaryAction to src/design-system/components/PassDeviceScreen/PassDeviceScreen.stories.tsx: play checks that a secondary Button "Spiel beenden" is rendered below the confirm button, calls only `secondaryAction.onClick` via click and Enter, and passes the tap-target check (src/design-system/components/PassDeviceScreen/PassDeviceScreen.stories.tsx)
- [ ] T076 [US4] Write src/app/__tests__/quit.browser.test.tsx in src/app/__tests__/quit.browser.test.tsx:
  - from the hand-over, turn (prompt with hint), score change, and transition, "Spiel beenden"
    opens a dialog with the title "Spiel wirklich beenden?" and the body "Der Spielstand geht
    verloren.";
  - "Abbrechen" and Escape each close it with an identical state and no new card content (for
    example `expectAbsent` for the options on the hand-over);
  - focus returns to "Spiel beenden";
  - "Beenden" shows the start screen and the storage key is removed; a remount still shows
    the start screen;
  - the dialog passes `expectNoA11yViolations`.

### Implementation for User Story 4

- [ ] T077 [US4] Add an optional `secondaryAction?: { label: string; onClick: () => void }` (secondary Button, full width, below the confirm) to src/design-system/components/PassDeviceScreen/PassDeviceScreen.tsx, and update contracts in specs/001-design-system/contracts/components.md (src/design-system/components/PassDeviceScreen/PassDeviceScreen.tsx)
- [ ] T078 [P] [US4] Implement src/app/screens/QuitDialog.tsx: a dismissible Dialog with title "Spiel wirklich beenden?", body "Der Spielstand geht verloren.", primary "Beenden", and secondary "Abbrechen" (src/app/screens/QuitDialog.tsx)
- [ ] T079 [US4] Add `OPEN_QUIT`, `CANCEL_QUIT`, and `CONFIRM_QUIT` (→ `start`) to src/app/appReducer.ts, and call `clear(storage)` on confirm in src/app/App.tsx (src/app/appReducer.ts, src/app/App.tsx)
- [ ] T080 [US4] Add the "Spiel beenden" trigger (secondary Button) to HandoverScreen (via `secondaryAction`), TurnScreen, ScoreChangeScreen, and TransitionScreen, and render QuitDialog when `quitDialogOpen` (src/app/screens/HandoverScreen.tsx, TurnScreen.tsx, ScoreChangeScreen.tsx, TransitionScreen.tsx, src/app/App.tsx)

**Checkpoint**: US4 is complete.

**Run**: `vp test` · `vp dev` → "Spiel beenden" → "Abbrechen" / "Beenden"

---

## Phase 7: User Story 5 – Card files: samples, private file, clear errors (Priority: P2)

**Goal**: an invalid card file shows a German error screen listing every problem; an
unplayable difficulty is disabled with the reason; a private file replaces the samples and is
labeled.

**Independent Test**: run with the samples, a valid private file, and private files breaking one
rule each.

### Tests for User Story 5 (write first, must fail)

- [ ] T081 [P] [US5] Add the stories OneDisabled and BothEnabled to src/design-system/components/DifficultySelector/DifficultySelector.stories.tsx (src/design-system/components/DifficultySelector/DifficultySelector.stories.tsx):
  - per-option `disabled` and `description`, for example "Zu wenige Karten (18 von 24)";
  - play: the disabled radio can't be selected by click or arrow keys;
  - play: the description is linked via `aria-describedby`;
  - play: the disabled state is shown by text, not only color.
- [ ] T082 [US5] Write src/app/__tests__/card-files.browser.test.tsx with injected card modules in src/app/__tests__/card-files.browser.test.tsx:
  - a module with 3 rule problems shows `h1` "Kartendatei ungültig", the file name, and all 3
    German messages, and offers no "Neues Spiel";
  - a `parseError` module shows "Die Datei ist kein gültiges JSON (Zeile 3, Spalte 7).";
  - a valid module with 18 easy distinct cues disables "Einfach" with "Zu wenige Karten (18 von
    24)" and keeps "Schwierig" playable;
  - a module with neither difficulty playable shows the `no-playable-difficulty` message;
  - `source: 'private'` shows the footer "Eigene Karten", and the game uses only private
    cards (a distinctive question text appears and no sample question does);
  - `source: 'sample'` shows "Beispielkarten";
  - a11y and overflow checks pass on the error screen at 320 px.

### Implementation for User Story 5

- [ ] T083 [US5] Extend DifficultySelector with an optional per-option `options?: Partial<Record<Difficulty, { disabled?: boolean; description?: string }>>` (native `disabled`, `aria-describedby`, muted text at AA, and an "info" icon beside the description), and update specs/001-design-system/contracts/components.md (src/design-system/components/DifficultySelector/DifficultySelector.tsx, DifficultySelector.module.css)
- [ ] T084 [P] [US5] Implement src/app/screens/CardErrorScreen.tsx: Screen, `h1` "Kartendatei ungültig", the file name, an error Notice listing `formatProblemDe` for each problem, and the text "Bitte korrigiere die Datei und lade die Seite neu." (src/app/screens/CardErrorScreen.tsx)
- [ ] T085 [US5] Add the `card-error` AppState and replace the US1 fallback with CardErrorScreen in src/app/App.tsx and src/app/appReducer.ts (src/app/App.tsx, src/app/appReducer.ts)
- [ ] T086 [P] [US5] Use `playableDifficulties` in src/app/screens/DifficultyScreen.tsx to disable unplayable options with "Zu wenige Karten ({distinctCues} von 24)", and add the footer "Beispielkarten" / "Eigene Karten" from `cardSet.source` to src/app/screens/StartScreen.tsx (src/app/screens/DifficultyScreen.tsx, src/app/screens/StartScreen.tsx)

**Checkpoint**: all five stories are complete.

**Run**: `vp test` · quickstart step 4 (private file valid, broken, too few; `git status` clean)

---

## Phase 8: Polish and Cross-Cutting Concerns

- [ ] T087 [P] Write src/engine/__tests__/performance.test.ts: `createGame` with a 1,000-card pool takes under 10 ms on average over 50 runs (plan performance goal) (src/engine/__tests__/performance.test.ts)
- [ ] T088 [P] Extend README.md with a "Playing" section (how a turn works, who holds the device) and a "Cards" section (sample vs private file at `cards/private/cards.json`, format link, "never commit", "don't push Docker images built with private cards", how build errors look) (README.md)
- [ ] T089 [P] Review all German copy in src/app/copy.ts and cards/sample-cards.json for Swiss spelling and tone, and confirm the sample cards are original (constitution IV) (src/app/copy.ts, cards/sample-cards.json)
- [ ] T090 Run the full quickstart (specs/002-local-game/quickstart.md, steps 1–5):
  - `vp check`, `vp test`, `vp build`, `docker compose build`, and `docker compose up`;
  - a manual playthrough on a real phone;
  - an offline check in devtools.
- [ ] T091 Do a final constitution compliance review against the plan.md Constitution Check table (I–VIII, T1–T4, Q), and record the result and any follow-ups in specs/002-local-game/checklists/requirements.md

**Run**: `docker compose up` → play at http://localhost:8080, Storybook at :6006

---

## Dependencies and Execution Order

### Phase dependencies

- **Before Phase 1**: feature 001 tasks T001–T069 are complete.
- **Setup (1)**: then **Foundational (2)**, which blocks all stories.
- **US1 (3)**: after Foundational.
- **US2 (4)**: after US1. It extends `reduce`, `cardView`, and the screens from US1.
- **US3 (5)**: after US2. Reload points include memory and results.
- **US4 (6)**: after US3, because confirming quit clears the save (`clear` from US3). If US3
  is skipped, US4 still works without clearing storage.
- **US5 (7)**: after US1 (needs App and screens). It is independent of US2–US4 and may run in
  parallel with them.
- **Polish (8)**: after all stories.

### Within each story

The test tasks come first and fail. Then come engine changes, persistence, design-system
extensions (story first), the app reducer, the screens, and the wiring. The checkpoint run is
green.

### Parallel opportunities

- Setup: T002–T005, T007, T008.
- Foundational tests T010–T016; implementation T019 and T020, then T022, T023, and T026.
- US1 tests T030–T037; screens T044–T048 (separate files).
- US2 tests T052–T056; screens T060–T062.
- US3 tests T064–T067; T070 in parallel with T069.
- US5 can be done by a second person in parallel with US2–US4 once US1 is done.

## Parallel Example: User Story 1

```bash
# Tests first, all in separate files:
Task: "Write game.test.ts in src/engine/__tests__/"
Task: "Write turn-order.test.ts in src/engine/__tests__/"
Task: "Write scoring.test.ts in src/engine/__tests__/"
Task: "Write illegal-actions.test.ts in src/engine/__tests__/"
Task: "Write card-view.test.ts in src/engine/__tests__/"
Task: "Write serialization.test.ts in src/engine/__tests__/"
# After engine T039–T040, the screens in parallel:
Task: "Implement StartScreen and DifficultyScreen in src/app/screens/"
Task: "Implement HandoverScreen in src/app/screens/HandoverScreen.tsx"
Task: "Implement TurnScreen in src/app/screens/TurnScreen.tsx"
Task: "Implement ScoreChangeScreen in src/app/screens/ScoreChangeScreen.tsx"
Task: "Implement TransitionScreen in src/app/screens/TransitionScreen.tsx"
```

## Implementation Strategy

### MVP first

Setup, then Foundational, then US1 (quiz round playable), then US2 (full game). US1 + US2 are the
MVP: two players can play a complete game. Stop and play a real game on a phone.

### Incremental delivery

US3 (reload safety), US4 (quit), then US5 (card errors and private file). Each phase ends with
`vp test` green and a runnable `vp dev` or `docker compose up`.

## Notes

- Engine tests are never written after the code they cover (constitution VI).
- Card content: commit only `cards/sample-cards.json` and `cards/private/README.md`; the audit
  T004 guards `.gitignore`.
- Commit after each checkpoint; `vp check` must be clean.
