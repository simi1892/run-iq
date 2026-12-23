# Private cards

Put your own card file here as `cards/private/cards.json`. When this file exists, it
**replaces the sample cards** (`cards/sample-cards.json`) entirely, both in `vp dev` and in
`vp build`. The start screen then shows "Eigene Karten" instead of "Beispielkarten".

## Format

The file uses card format version 1, described in
[specs/002-local-game/contracts/card-file.md](../../specs/002-local-game/contracts/card-file.md):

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
      "funFact": "Optional."
    }
  ]
}
```

A difficulty is playable when it has at least 24 cards with different cues. `vp build` fails
and lists every problem if the file is invalid; `vp dev` shows the problems in German in the
app.

## Privacy

- **Never commit this file.** `.gitignore` ignores everything in this folder except this
  README, and `tests/audit/private-cards.audit.test.ts` checks that it stays that way.
- **Docker images built while this file exists contain it: do not push them** to any
  registry.
