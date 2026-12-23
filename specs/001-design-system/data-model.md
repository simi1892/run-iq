# Data Model: Run-IQ Neobrutalist Design System

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-22

This feature has no persisted data and no game state. The "entities" are display-data shapes
passed to components as props, the design tokens, and the view states of each component. All
shapes are plain, serializable values, compatible with the future engine state (Principle V),
without depending on it.

## Shared value types

| Type | Values | Notes |
|------|--------|-------|
| `Difficulty` | `'easy' \| 'difficult'` | Shown as "Einfach" / "Schwierig"; easy = red, difficult = blue |
| `Round` | `'quiz' \| 'memory'` | Shown as "Quizrunde" / "Gedächtnisrunde" |
| `OptionLetter` | `'A' \| 'B' \| 'C'` | Derived from option position 0, 1, 2 |
| `PlayerIndex` | `0 \| 1` | Position in the two-player tuple |
| `ScoreChange` | `4 \| 2 \| -2` | Optional last change shown next to an IQ value; displayed as "+4", "+2", "−2" (U+2212) |

## CardDisplayData

The content of one card side as the caller knows it. Components never receive the whole object
in a hidden state (see `QuizCardView`).

| Field | Type | Rules |
|-------|------|-------|
| `category` | string | 1–30 characters; shown in the yellow label |
| `difficulty` | `Difficulty` | Selects the face color and the difficulty text |
| `question` | string | 1–300 characters |
| `options` | `[string, string, string]` | Exactly 3 entries, each 1–80 characters |
| `correctIndex` | `0 \| 1 \| 2` | Exactly one correct option |
| `memoryCue` | string | Expected to be an exact substring of `question` |
| `memoryHint` | string | Expected to be an exact substring of `question` |
| `funFact` | string, optional | Shown only in the solution view; no placeholder when absent |

Content validation (substring rule, unique cues) belongs to a later feature. The design system
only renders robustly when rules are violated (see `QuestionSegment`).

## QuizCardView (state machine, display only)

The quiz card's props are a **discriminated union on `view`**. Each view receives **only** the
data it may show, so hidden information cannot be rendered by accident (FR-011, Principle II).

| `view` | Data received (besides `category`, `difficulty`) | Shows |
|--------|--------------------------------------------------|-------|
| `question` | `question`, optional `markings` | Question only |
| `question-options` | `question`, optional `markings`, `options` | Question and A/B/C options (neutral) |
| `solution` | `question`, optional `markings`, `options`, `correctIndex`, optional `funFact` | Options with the correct one marked; fun fact if present |
| `memory-cue` | `cue` | Cue only, single underline |
| `memory-hint` | `cue`, `hint` | Cue (single underline) and hint (double underline) |

`markings` = `{ cue: string; hint: string }` and is used only when the caller wants the
underlines in the question text.

Typical sequences, decided by the game later rather than by the component:
`question → question-options → solution`, `question → solution`,
`memory-cue → memory-hint`, and `memory-cue → solution`.

## QuestionSegment (derived, pure helper `segmentQuestion`)

`segmentQuestion(question, markings?) → QuestionSegment[]`, where
`QuestionSegment = { text: string; mark: 'cue' | 'hint' | null }`.

Rules (unit-tested):

1. Joining all segment texts returns `question` unchanged.
2. Only the **first** occurrence of the cue and of the hint is marked.
3. If the cue or hint is empty or not found, it is not marked and no error is raised.
4. If the cue and hint ranges overlap, only the cue is marked.
5. Without `markings`, a single unmarked segment is returned.

## PlayerDisplayData

| Field | Type | Rules |
|-------|------|-------|
| `name` | string | 1–20 characters; wraps, never truncated |
| `iq` | integer | Display range 52–196; tabular figures, width reserved for 3 digits |
| `lastChange` | `ScoreChange`, optional | Shown as a badge and announced politely |

## ScoreBoard state

| Field | Type | Rules |
|-------|------|-------|
| `players` | `[PlayerDisplayData, PlayerDisplayData]` | Always two players |
| `activePlayer` | `PlayerIndex`, optional | Marked with text "am Zug" and an icon, not only color |
| `result` | `{ kind: 'winner'; winner: PlayerIndex } \| { kind: 'draw' }`, optional | Result view: "… gewinnt" / "Unentschieden"; when set, `activePlayer` is ignored |

The component never compares scores. The caller decides the winner (no game logic, FR-001).

## Other component states

| Component | State fields | States covered by stories |
|-----------|--------------|---------------------------|
| Button | `variant: 'primary' \| 'secondary' \| 'positive' \| 'negative'`, `fullWidth`, `disabled`, `icon` | default, hover, focus, pressed, disabled × each variant; with and without icon; full width |
| AnswerOption | `letter`, `text`, `state: 'neutral' \| 'correct' \| 'not-correct'` | three states; long text |
| TurnBanner | `playerName`, `round`, `cardNumber` (1–12), `cardTotal` (default 12) | quiz, memory, first card, last card, long name |
| JudgeControls | `disabled` | enabled, disabled, keyboard activation of each |
| PassDeviceScreen | `playerName`, optional `message` | without message, with round-transition message, long name |
| DifficultySelector | `value: Difficulty \| null` | none selected, easy, difficult, focus, keyboard arrows |
| Dialog | `open`, `title`, `dismissible`, primary and optional secondary action | dismissible, non-dismissible, long content scrolling, one or two actions |
| NameInput | `label`, `value`, `placeholder`, `maxLength` (20), `error`, `disabled` | empty, filled, focus, at the limit, error, disabled |
| Screen / Stack / Cluster | `gap` (spacing token name), `align` | layout examples only |

## Design tokens (entity)

A token is a CSS custom property declared once in `tokens.css` with a name, a value, and a usage
note (documented in the catalog). The full catalog is in
[contracts/tokens.md](./contracts/tokens.md).

| Group | Prefix | Validation (audit tests) |
|-------|--------|--------------------------|
| Color | `--color-*` | Every documented text/background pair meets AA (≥ 4.5:1; ≥ 3:1 for large text and UI) |
| Typography | `--font-*`, `--text-*`, `--weight-*`, `--leading-*` | Base body size ≥ 16 px |
| Border | `--border-*` | Solid ink borders only |
| Radius | `--radius-*` | ≤ 6 px ("square or slightly rounded") |
| Shadow | `--shadow-*` | Hard offset, blur radius exactly 0, no spread |
| Spacing | `--space-*` | Fixed scale; `--size-tap-min` = 44 px |
| Motion | `--motion-*` | Set to `0ms` under `prefers-reduced-motion: reduce` |
| Layout | `--layout-*` | Maximum reading width for desktop |
