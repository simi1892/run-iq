# Contract: Persistence and Screens

**Feature**: [../spec.md](../spec.md) | **Data model**: [../data-model.md](../data-model.md)

## Persistence (`src/persistence/`)

```ts
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}
export const SAVE_KEY = 'run-iq:game';
export function probeStorage(storage: StorageLike | undefined): boolean; // write/remove test, never throws
export function save(storage: StorageLike, state: GameState): boolean;   // false on quota or other errors
export function load(storage: StorageLike, cards: CardSet): RestoreResult; // see data-model
export function clear(storage: StorageLike): void;
```

| # | Guarantee |
|---|-----------|
| P1 | `save` then `load` returns `ok` with `resume(state)` for every reachable state |
| P2 | Missing key → `{ ok: false, reason: 'none' }` (no notice shown) |
| P3 | Invalid JSON, wrong `format`, or a failed `isGameState` check → `corrupt`; a different `version` → `version`; the save is removed |
| P4 | An id not in the current `CardSet` → `missing-cards`; a recomputed fingerprint that differs → `cards-changed`; the save is removed |
| P5 | Storage that throws on access or write never crashes the app. `probeStorage` returns `false` and the game runs in memory with a notice |
| P6 | The app calls `save` after every successful engine action and after `createGame`. `clear` runs on a confirmed quit and on "Neues Spiel" from the results |

## Screens (`src/app/screens/`)

All screens use only design-system components (feature 001 plus the extensions in
[research R10](../research.md#r10-design-system-extensions-needed-by-the-game)). They contain no
CSS of their own beyond layout-helper props. All copy is German in Swiss spelling.

| Screen | Shown when | Content and actions (German copy) |
|--------|------------|-----------------------------------|
| Start | `start` | "Run-IQ", short explanation, "Neues Spiel"; notice "Das gespeicherte Spiel konnte nicht fortgesetzt werden." if `resume-failed`; footer "Beispielkarten" / "Eigene Karten" |
| Difficulty | `difficulty` | DifficultySelector ("Einfach" / "Schwierig"; an unplayable one is disabled with the reason "Zu wenige Karten (x von 24)"); "Spiel starten" (enabled after a choice); "Zurück" |
| Handover | `handover` | "Gib das Gerät an Spieler {reader} weiter." with the message "Spieler {reader} liest vor, Spieler {answering} antwortet." (prefixed by "Die Gedächtnisrunde beginnt." on memory turn 0); confirm "Ich bin Spieler {reader} – los geht's"; secondary "Spiel beenden" |
| Turn | `prompt` | TurnBanner (answering player, round, "Karte x von 12"); ScoreBoard (active = answering player); QuizCard (`cardView`); "Hinweis zeigen" (until hint or solution), "Lösung zeigen" (until solution); JudgeControls (only after solution); "Spiel beenden" |
| Score change | `scored` | ScoreBoard with `lastChange` ("+4" / "+2" / "−2"); a short line such as "Richtig ohne Hinweis: +4"; "Weiter"; "Spiel beenden" |
| Transition | `transition` | "Quizrunde beendet"; ScoreBoard; "Als Nächstes: Gedächtnisrunde"; "Weiter"; "Spiel beenden" |
| Results | `finished` | ScoreBoard `result` ("Spieler x gewinnt" / "Unentschieden"); "Neues Spiel" |
| Quit dialog | `quitDialogOpen` | Title "Spiel wirklich beenden?"; body "Der Spielstand geht verloren."; primary "Beenden"; secondary "Abbrechen"; dismissible (Escape = cancel) |
| Card error | `card-error` | "Kartendatei ungültig"; file name; a list of German problem messages; a hint to fix the file and reload |
| Storage notice | `storageAvailable === false` | Notice on Start and Handover: "Speichern nicht möglich: Ein Neuladen beendet das Spiel." |

**Focus management**: after each screen change, focus moves to the screen's main heading, so
keyboard and screen-reader users notice the change. The quit dialog restores focus on close
(design-system Dialog).

**Double taps**: actions are dispatched synchronously through the engine. A second tap in the
same phase is rejected by the engine (E6, E7) and ignored by the UI, with no error shown.
