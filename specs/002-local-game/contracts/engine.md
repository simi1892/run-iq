# Contract: Game Engine API

**Feature**: [../spec.md](../spec.md) | **Data model**: [../data-model.md](../data-model.md)

Module: `src/engine/index.ts`. It's pure TypeScript and MUST NOT import React, DOM or browser
APIs, storage, timers, `src/app/`, `src/persistence/`, or `src/design-system/` (not even types).
An audit test enforces this. `cardView` returns the engine's own `CardView` union. It is
structurally identical to the design-system `QuizCard` props, so the app passes it through
without mapping, and a type test in `src/app/` asserts that it stays assignable.

## Exports

```ts
// randomness
export interface Random { nextInt(maxExclusive: number): number } // 0 ≤ n < maxExclusive
export function createSeededRandom(seed: number): Random;          // mulberry32, deterministic
export function shuffle<T>(items: readonly T[], random: Random): T[]; // Fisher–Yates, new array

// deck
export function normalizeCue(cue: string): string;
export function playableDifficulties(cards: readonly Card[]):
  Record<Difficulty, { playable: boolean; distinctCues: number }>;
export function selectDeck(cards: readonly Card[], difficulty: Difficulty, random: Random):
  { ok: true; ids: CardId[] } | { ok: false; code: 'not-enough-cards'; available: number };
export function deckFingerprint(cards: readonly Card[]): string; // order-sensitive, FNV-1a hex

// lifecycle
export function createGame(input: { cards: readonly Card[]; difficulty: Difficulty; random: Random }):
  { ok: true; state: GameState } | { ok: false; code: 'not-enough-cards'; available: number };
export function reduce(state: GameState, action: Action):
  { ok: true; state: GameState } | { ok: false; error: EngineError };
export function resume(state: GameState): GameState;

// selectors
export function answeringPlayer(state: GameState): PlayerIndex;
export function readerPlayer(state: GameState): PlayerIndex;
export function currentCardId(state: GameState): CardId;
export function cardProgress(state: GameState): { number: number; total: 12 };
export function cardView(state: GameState, card: Card): CardView | null; // null when no card is shown
export function outcome(state: GameState):
  { kind: 'winner'; winner: PlayerIndex } | { kind: 'draw' } | null; // null unless finished

// guards
export function isGameState(value: unknown): value is GameState; // structural check for restore
```

## Behavior guarantees (each covered by tests written before the implementation)

| # | Guarantee |
|---|-----------|
| E1 | `createGame` returns IQ `[100, 100]`, the given difficulty, phase `handover`, round `quiz`, and turn 0 |
| E2 | Both deals contain the same 24 distinct ids with pairwise distinct normalized cues, and each player has 12 per round |
| E3 | The same seed and input give an identical state; different seeds give different orders (statistically) |
| E4 | `answeringPlayer` alternates on every turn. Spieler 1 (`0`) answers turn 0 of both rounds, and no player answers two consecutive turns across the transition |
| E5 | Scoring in both rounds: correct without hint `+4`, correct with hint `+2`, wrong with or without hint `−2` |
| E6 | `SHOW_HINT` is rejected after the solution or a second time. `JUDGE` is rejected before the solution or a second time. `CONTINUE` is rejected outside `scored` and `transition` |
| E7 | Every rejected action returns `ILLEGAL_ACTION` and the input state is deep-equal to before |
| E8 | After 24 quiz turns comes `transition`, then the memory round's turn 0 `handover`. After 24 memory turns comes `finished` |
| E9 | `outcome` reports the higher IQ as the winner, or a draw if the IQs are equal |
| E10 | `resume`: `prompt` → `handover` keeping the flags; `scored` → the same as `CONTINUE`; other phases unchanged; idempotent |
| E11 | `JSON.parse(JSON.stringify(s))` deep-equals `s` for every reachable state |
| E12 | In a simulation of 1,000 seeded random games, every invariant in the data model holds after every action (SC-004) |
| E13 | `cardView` never includes withheld fields (see the table below) |

## `cardView` mapping (fairness)

| Round | Phase or flags | View passed to `QuizCard` | Fields included |
|-------|----------------|---------------------------|-----------------|
| quiz | `prompt`, no hint, no solution | `question` | category, difficulty, question, markings |
| quiz | `prompt`, hint, no solution | `question-options` | + options |
| quiz or memory | `prompt` with solution, or `scored` | `solution` | + options, correctIndex, funFact |
| memory | `prompt`, no hint, no solution | `memory-cue` | category, difficulty, cue |
| memory | `prompt`, hint, no solution | `memory-hint` | + hint |
| any | `handover`, `transition`, `finished` | none (no card rendered) | none |
