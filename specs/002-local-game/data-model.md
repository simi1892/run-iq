# Data Model: Run-IQ Local Game

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-23

All engine types are plain, JSON-serializable values (no classes, `Date`, `Map`, functions, or
`undefined` fields). Card-file details are in [contracts/card-file.md](./contracts/card-file.md).

## Card (validated)

| Field | Type | Rules (see card-file contract for codes) |
|-------|------|-------------------------------------------|
| `id` | `string` | Non-empty, unique in the file |
| `category` | `string` | 1–30 characters |
| `difficulty` | `'easy' \| 'difficult'` | n/a |
| `question` | `string` | 1–300 characters |
| `cue` | `string` | Non-empty, exact substring of `question` |
| `hint` | `string` | Non-empty, exact substring of `question` |
| `options` | `[string, string, string]` | Exactly 3, non-empty, at most 80 characters each, pairwise distinct |
| `correctIndex` | `0 \| 1 \| 2` | n/a |
| `funFact` | `string` (optional) | Non-empty when present |

`CardId = string`. `CardSet = { source: 'sample' | 'private'; cards: readonly Card[]; byId: Record<CardId, Card> }`
(app-side lookup; not part of the game state).

## GameState (engine, persisted)

```ts
type PlayerIndex = 0 | 1;
type Round = 'quiz' | 'memory';
type Phase = 'handover' | 'prompt' | 'scored' | 'transition' | 'finished';
type Delta = 4 | 2 | -2;

interface GameState {
  schemaVersion: 1;
  difficulty: 'easy' | 'difficult';
  deck: {
    quiz: CardId[];      // length 24; turn i answered by player i % 2
    memory: CardId[];    // same 24 ids, independent shuffle
  };
  deckFingerprint: string;          // FNV-1a hex of canonical JSON of the 24 cards
  round: Round;
  turnIndex: number;                // 0..23 within the round
  phase: Phase;
  hintShown: boolean;               // current turn
  solutionShown: boolean;           // current turn
  iq: [number, number];             // start [100, 100]
  lastChange: { player: PlayerIndex; delta: Delta } | null;
}
```

**Invariants** (asserted by tests after every action):

1. `deck.quiz` and `deck.memory` each have 24 distinct ids. They contain the same set of ids, and
   no two of their cards share a normalized cue.
2. `0 ≤ turnIndex ≤ 23`. `hintShown` and `solutionShown` are `false` in `scored`, `transition`,
   and `finished`, and when a turn's first `handover` begins. They can be `true` in `handover`
   only after `resume()` returned a turn that was in progress.
3. `iq[p] = 100 + Σ deltas of p`. `lastChange` is non-null only in `scored`.
4. `phase === 'transition'` ⇒ `round === 'quiz'` and `turnIndex === 23`.
   `phase === 'finished'` ⇒ `round === 'memory'` and `turnIndex === 23`.

## Actions

```ts
type Action =
  | { type: 'CONFIRM_HANDOVER' }
  | { type: 'SHOW_HINT' }
  | { type: 'SHOW_SOLUTION' }
  | { type: 'JUDGE'; correct: boolean }
  | { type: 'CONTINUE' };
```

Errors: `{ code: 'ILLEGAL_ACTION'; phase: Phase; action: Action['type']; reason: string }`.

## Phase transitions

| From phase | Action | Guard | To phase | Effects |
|------------|--------|-------|----------|---------|
| `handover` | `CONFIRM_HANDOVER` | n/a | `prompt` | Keeps `hintShown` and `solutionShown` (relevant after resume) |
| `prompt` | `SHOW_HINT` | `!hintShown && !solutionShown` | `prompt` | `hintShown = true` |
| `prompt` | `SHOW_SOLUTION` | `!solutionShown` | `prompt` | `solutionShown = true` |
| `prompt` | `JUDGE` | `solutionShown` | `scored` | `delta = correct ? (hintShown ? 2 : 4) : -2`; `iq[answering] += delta`; `lastChange` set; flags reset |
| `scored` | `CONTINUE` | `turnIndex < 23` | `handover` | `turnIndex += 1`; `lastChange = null` |
| `scored` | `CONTINUE` | `turnIndex = 23`, `round = quiz` | `transition` | `lastChange = null` |
| `scored` | `CONTINUE` | `turnIndex = 23`, `round = memory` | `finished` | `lastChange = null` |
| `transition` | `CONTINUE` | n/a | `handover` | `round = memory`; `turnIndex = 0` |
| any other combination | n/a | n/a | n/a | Rejected with `ILLEGAL_ACTION`; state unchanged |

`resume(state)` (pure, applied once when a saved game is loaded):

- `prompt` → `handover`, keeping the flags.
- `scored` → the result of `CONTINUE`.
- `handover`, `transition`, and `finished` are returned unchanged.

## Selectors (pure)

| Selector | Result |
|----------|--------|
| `answeringPlayer(s)` | `(s.turnIndex % 2) as PlayerIndex` |
| `readerPlayer(s)` | `1 - answeringPlayer(s)` |
| `currentCardId(s)` | `s.deck[s.round][s.turnIndex]` |
| `cardProgress(s)` | `{ number: floor(turnIndex / 2) + 1, total: 12 }` |
| `cardView(s, card)` | The engine's `CardView` (identical in shape to the design-system `QuizCard` props) or `null` (see contracts/engine.md) |
| `outcome(s)` | Only in `finished`: `{ kind: 'winner', winner }` or `{ kind: 'draw' }` |

## Deck selection (pure)

- `normalizeCue(cue) = cue.trim().toLocaleLowerCase('de-CH')`.
- `playableDifficulties(cards) → Record<Difficulty, { playable: boolean; distinctCues: number }>`;
  a difficulty is playable when `distinctCues ≥ 24`.
- `selectDeck(cards, difficulty, random) → { ok: true; ids: CardId[24] } | { ok: false; code: 'not-enough-cards'; available: number }`.
- `createGame({ cards, difficulty, random }) → { ok: true; state } | { ok: false; code: 'not-enough-cards' }`.
  It calls `selectDeck`, shuffles twice (quiz and memory), and computes the fingerprint.

## SaveEnvelope (persistence)

```ts
interface SaveEnvelope { format: 'run-iq-save'; version: 1; state: GameState }
type RestoreResult =
  | { ok: true; state: GameState }                       // already passed through resume()
  | { ok: false; reason: 'none' | 'corrupt' | 'version' | 'missing-cards' | 'cards-changed' };
```

## AppState (UI only, not persisted)

```ts
type AppState =
  | { kind: 'loading' }
  | { kind: 'card-error'; problems: CardProblem[] }               // German error screen
  | { kind: 'start'; notice?: 'resume-failed' }
  | { kind: 'difficulty' }
  | { kind: 'game'; game: GameState; quitDialogOpen: boolean };
// plus: storageAvailable: boolean (shown as a Notice when false)
```

## Screen mapping

| AppState / phase | Screen | Main design-system components |
|------------------|--------|-------------------------------|
| `start` | StartScreen | Screen, Stack, Button, Notice |
| `difficulty` | DifficultyScreen | Screen, DifficultySelector (with disabled options), Button |
| `game` / `handover` | HandoverScreen | PassDeviceScreen (message with roles, secondary action "Spiel beenden") |
| `game` / `prompt` | TurnScreen | TurnBanner, ScoreBoard, QuizCard (view from `cardView`), Button, JudgeControls |
| `game` / `scored` | ScoreChangeScreen | ScoreBoard (with `lastChange`), QuizCard `solution`, Button "Weiter" |
| `game` / `transition` | TransitionScreen | ScoreBoard, Button "Weiter" |
| `game` / `finished` | ResultsScreen | ScoreBoard (`result`), Button "Neues Spiel" |
| `game` / `quitDialogOpen` | QuitDialog over the current screen | Dialog |
| `card-error` | CardErrorScreen | Screen, Notice (error list) |
