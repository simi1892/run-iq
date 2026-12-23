# Contract: Design-System Components (public API)

**Feature**: [../spec.md](../spec.md) | **Data model**: [../data-model.md](../data-model.md)

The public surface is everything exported from `src/design-system/index.ts`. Stories, docs
helpers, and test utilities are **not** exported. Types below are the contract; implementation
details may differ as long as the behavior holds.

## Global behavior (applies to every component)

- Every user-facing text is German (Swiss spelling, no "ß"). Default copy is listed per
  component; caller-provided text (names, card content) is rendered as given.
- Every component uses only tokens from [tokens.md](./tokens.md).
- Interactive elements are at least 44 × 44 px, operable by keyboard, and show the `:focus-visible`
  ring.
- No component animates when `prefers-reduced-motion: reduce` is set.
- No component contains game logic. Callbacks only report user intent.
- Every component forwards `className` only to its root element, to allow layout placement. It
  must not be used for visual overrides in compositions.

## Button

```ts
type ButtonVariant = 'primary' | 'secondary' | 'positive' | 'negative';
interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: ButtonVariant;          // default 'primary'
  icon?: IconName;                  // leading icon, decorative
  fullWidth?: boolean;              // default false
  children: React.ReactNode;        // visible German label (required)
}
```

- Renders a native `<button type="button">` unless `type` is given.
- Pressed state: shadow collapses to 0 and the element shifts by the shadow offset.
- `disabled` stops all activation and shows a disabled look with text still at AA contrast.

## QuizCard

```ts
interface CardBase { category: string; difficulty: Difficulty }
interface Markings { cue: string; hint: string }
type QuizCardProps = CardBase & (
  | { view: 'question'; question: string; markings?: Markings }
  | { view: 'question-options'; question: string; markings?: Markings;
      options: readonly [string, string, string] }
  | { view: 'solution'; question: string; markings?: Markings;
      options: readonly [string, string, string]; correctIndex: 0 | 1 | 2; funFact?: string }
  | { view: 'memory-cue'; cue: string }
  | { view: 'memory-hint'; cue: string; hint: string }
);
```

- Face color by `difficulty`. A yellow label shows `category`, and a text badge shows
  "Einfach" or "Schwierig".
- Markings: the cue is single-underlined and the hint double-underlined. Each is wrapped in an
  element whose accessible name includes "Stichwort" or "Hinweis" (visually hidden prefix).
- Rendering guarantees, verified by play tests:
  - In `question` and `memory-*` views, no option, solution, or fun-fact text is in the DOM.
  - In `memory-cue`, the hint text and the question text are absent.
- In `solution`, options are rendered with `AnswerOption` states: the correct one is
  `correct` and the others are `not-correct`. The fun fact is labeled "Wusstest du?".

## AnswerOption

```ts
interface AnswerOptionProps {
  letter: 'A' | 'B' | 'C';
  text: string;
  state?: 'neutral' | 'correct' | 'not-correct'; // default 'neutral'
}
```

- Display only, with no interactive role.
- `correct` adds a check icon and the visible text "Richtig". `not-correct` is de-emphasized
  but stays at AA contrast.

## ScoreBoard

```ts
interface PlayerDisplayData { name: string; iq: number; lastChange?: 4 | 2 | -2 }
interface ScoreBoardProps {
  players: readonly [PlayerDisplayData, PlayerDisplayData];
  activePlayer?: 0 | 1;
  result?: { kind: 'winner'; winner: 0 | 1 } | { kind: 'draw' };
}
```

- Two panels side by side, even at 320 px. "IQ" label, tabular figures.
- The active player shows the text "am Zug" plus an icon. In the result view it shows
  "{name} gewinnt" or "Unentschieden".
- `lastChange` renders as "+4", "+2", or "−2" and is announced through an `aria-live="polite"`
  region (for example, "Anna: plus 4, IQ 104").

## TurnBanner

```ts
interface TurnBannerProps {
  playerName: string;
  round: 'quiz' | 'memory';
  cardNumber: number;   // 1-based
  cardTotal?: number;   // default 12
}
```

- Shows "{playerName} ist am Zug", "Quizrunde" or "Gedächtnisrunde", and
  "Karte {cardNumber} von {cardTotal}".

## JudgeControls

```ts
interface JudgeControlsProps {
  onCorrect: () => void;
  onWrong: () => void;
  disabled?: boolean;
}
```

- Two `Button`s: "Richtig" (`positive`, check icon) and "Falsch" (`negative`, cross icon),
  separated by at least `--space-4`. A group label "Antwort bewerten" is provided for screen
  readers.

## PassDeviceScreen

```ts
interface PassDeviceScreenProps {
  playerName: string;
  message?: string;              // e.g. "Die Gedächtnisrunde beginnt"
  onConfirm: () => void;
}
```

- Full-screen surface showing the optional `message`, then "Gib das Gerät an {playerName}
  weiter", and one full-width `Button` "Ich bin {playerName} – los geht's".
- Contains no card content, and its props do not accept any.

## DifficultySelector

```ts
interface DifficultySelectorProps {
  value: Difficulty | null;
  onChange: (value: Difficulty) => void;
  legend?: string;               // default "Schwierigkeit wählen"
  name?: string;                 // radio group name, default "difficulty"
}
```

- A native `fieldset` and `legend` with two radio options styled as large tiles: "Einfach"
  (red) and "Schwierig" (blue). The selected tile shows a check icon and a heavier border.
  Arrow keys move the selection natively.

## Dialog

```ts
interface DialogAction { label: string; onClick: () => void }
interface DialogProps {
  open: boolean;
  title: string;
  children: React.ReactNode;
  primaryAction: DialogAction;
  secondaryAction?: DialogAction;   // default label suggestion "Abbrechen"
  dismissible?: boolean;            // default true
  onDismiss?: () => void;           // Escape / backdrop when dismissible
}
```

- Built on a native `<dialog>` opened with `showModal()`.
- Focus moves into the dialog on open and returns to the previously focused element on close.
- When `dismissible` is false, Escape (`cancel` event) and backdrop clicks are ignored.
- Long content scrolls inside the body while the actions stay visible, and the dialog fits a
  320 × 568 screen.

## NameInput

```ts
interface NameInputProps {
  label: string;                 // e.g. "Name Spieler 1"
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;          // e.g. "z. B. Anna"
  maxLength?: number;            // default 20
  error?: string;                // e.g. "Bitte gib einen Namen ein"
  disabled?: boolean;
}
```

- Visible `<label>`, `maxLength` enforced, and a visible counter "{n}/{max}".
- `error` sets `aria-invalid` and is linked with `aria-describedby`. It shows an alert icon and
  text, not only color.

## Layout helpers

```ts
type SpaceToken = '1' | '2' | '3' | '4' | '5' | '6' | '8';
interface ScreenProps { children: React.ReactNode }        // paper background, page padding, max width
interface StackProps  { gap?: SpaceToken; children: React.ReactNode }   // vertical flow
interface ClusterProps { gap?: SpaceToken; align?: 'start' | 'center' | 'end' | 'stretch';
                         children: React.ReactNode }       // horizontal, wraps on narrow screens
```

## Icon

```ts
type IconName = 'check' | 'cross' | 'hint' | 'arrow-right' | 'info' | 'alert';
interface IconProps { name: IconName; label?: string } // decorative (aria-hidden) unless label given
```

## Pure helper

```ts
function segmentQuestion(question: string, markings?: Markings): QuestionSegment[];
```

Behavior is specified in [../data-model.md](../data-model.md#questionsegment-derived-pure-helper-segmentquestion).
