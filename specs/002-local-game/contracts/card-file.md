# Contract: Card File

**Feature**: [../spec.md](../spec.md) | **Research**: [../research.md](../research.md#r5-card-validation-without-a-schema-library)

## Locations

| File | Tracked in Git | Role |
|------|----------------|------|
| `cards/sample-cards.json` | yes | 48 original sample cards (24 `easy`, 24 `difficult`) |
| `cards/private/cards.json` | **no** (`.gitignore`: `cards/private/*`, `!cards/private/README.md`) | If present, replaces the samples entirely |
| `cards/private/README.md` | yes | Explains the format, the privacy rule, and the "don't push Docker images built with private cards" warning |

The selection happens when the app is built or the dev server starts, through the virtual module
`virtual:run-iq/cards`, which exports
`{ source: 'sample' | 'private'; fileName: string; raw: unknown } | { source; fileName; parseError: { message: string; line?: number; column?: number } }`.

## Format (version 1)

```json
{
  "format": "run-iq-cards",
  "version": 1,
  "cards": [
    {
      "id": "e-001",
      "category": "Geografie",
      "difficulty": "easy",
      "question": "Welcher Fluss fliesst durch Basel und mündet in die Nordsee?",
      "cue": "Basel",
      "hint": "Nordsee",
      "options": ["Rhein", "Rhone", "Aare"],
      "correctIndex": 0,
      "funFact": "Der Rhein ist rund 1230 Kilometer lang."
    }
  ]
}
```

## Validation rules and problem codes

Validation collects **all** problems; it doesn't stop at the first. A problem is reported as
`{ code, cardIndex?, cardId?, field?, params? }`, where `cardIndex` is 0-based and shown 1-based.

| Code | Rule | German message (UI) | English message (build) |
|------|------|---------------------|-------------------------|
| `json-syntax` | The file is valid JSON | "Die Datei ist kein gültiges JSON (Zeile {line}, Spalte {column})." | "Invalid JSON at line {line}, column {column}" |
| `file-shape` | Top-level object with `format: "run-iq-cards"`, `version: 1`, and a `cards` array | "Die Datei hat nicht das erwartete Format „run-iq-cards“, Version 1." | "Expected {format: 'run-iq-cards', version: 1, cards: [...]}" |
| `card-shape` | Each card is an object | "Karte {n}: ist kein Objekt." | "Card {n}: not an object" |
| `unknown-field` | No fields besides the nine listed | "Karte {id}: unbekanntes Feld „{field}“." | "Card {id}: unknown field '{field}'" |
| `missing-field` | Required field present | "Karte {id}: Feld „{field}“ fehlt." | "Card {id}: missing field '{field}'" |
| `wrong-type` | Field has the expected type | "Karte {id}: Feld „{field}“ hat den falschen Typ." | "Card {id}: field '{field}' has wrong type" |
| `id-empty` / `id-duplicate` | `id` non-empty and unique | "Karte {n}: id fehlt." / "Karte {id}: id kommt mehrfach vor." | "Card {n}: empty id" / "Card {id}: duplicate id" |
| `difficulty-invalid` | `easy` or `difficult` | "Karte {id}: Schwierigkeit muss „easy“ oder „difficult“ sein." | "Card {id}: difficulty must be 'easy' or 'difficult'" |
| `length` | category 1–30, question 1–300, each option 1–80 | "Karte {id}: „{field}“ muss {min}–{max} Zeichen lang sein." | "Card {id}: '{field}' must be {min}-{max} characters" |
| `options-count` | Exactly 3 options | "Karte {id}: genau 3 Antworten nötig." | "Card {id}: exactly 3 options required" |
| `options-duplicate` | Options pairwise distinct | "Karte {id}: Antworten müssen verschieden sein." | "Card {id}: options must be distinct" |
| `correct-index` | `correctIndex` ∈ {0, 1, 2} | "Karte {id}: correctIndex muss 0, 1 oder 2 sein." | "Card {id}: correctIndex must be 0, 1 or 2" |
| `cue-not-in-question` | `cue` non-empty and an exact substring of `question` | "Karte {id}: Stichwort „{cue}“ kommt in der Frage nicht vor." | "Card {id}: cue not found in question" |
| `hint-not-in-question` | `hint` non-empty and an exact substring of `question` | "Karte {id}: Hinweis „{hint}“ kommt in der Frage nicht vor." | "Card {id}: hint not found in question" |
| `fun-fact-empty` | `funFact`, if present, non-empty | "Karte {id}: funFact darf nicht leer sein." | "Card {id}: funFact must not be empty" |

**After validation** (file-level, not an error by itself): `playableDifficulties` decides which
difficulties have at least 24 distinct cues. If neither does, the UI shows the card-error screen
with the problem `no-playable-difficulty`: "Für keine Schwierigkeit gibt es 24 Karten mit
verschiedenen Stichwörtern." The build only warns about this, because the samples guarantee
both difficulties are playable.

## Build and load behavior

| Situation | `vp build` | `vp dev` / running app |
|-----------|------------|------------------------|
| Valid file | Succeeds; the bundle contains the cards | Game available |
| JSON syntax error | Fails: "Run-IQ cards: {file}: Invalid JSON at line …" | Card-error screen (German) |
| Any rule broken | Fails and lists every problem, one per line, with file, card, and rule | Card-error screen listing every problem |
| Private file present | Uses the private file only | Same; the start screen footer says "Eigene Karten" vs "Beispielkarten" |

The sample file is validated by a unit test as well, which also checks that there are 24 cards
per difficulty with distinct cues, no "ß", and no Swiss IQ content (original text, reviewed
manually).
