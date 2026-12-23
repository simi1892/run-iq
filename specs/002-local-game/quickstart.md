# Quickstart: Validate the Run-IQ Local Game

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

**Prerequisites**: feature 001 (design system) is implemented, and its quickstart passes. Use the
same toolchain: `vp`, Node 26.15.1 from `.node-version`, Docker, and Chromium installed once with
`vp exec playwright install chromium`.

## 1. Install and static checks

```bash
vp install --frozen-lockfile
vp check
```

**Expected**: no errors. The only new dependency is `axe-core@4.14.1`. The lint and audit rules
report no imports from React, DOM, storage, or `src/app` inside `src/engine/`.

## 2. Tests

```bash
vp test
```

**Expected**: all projects pass.

| Project | Proves |
|---------|--------|
| `unit` | The engine guarantees E1–E13 ([contracts/engine.md](./contracts/engine.md)), including the 1,000-game seeded simulation; every card-file rule (one failing fixture per code); the sample file is valid with 24 distinct cues per difficulty; persistence P1–P6 with a fake storage; and the audits (engine purity, `cards/private/cards.json` ignored by Git, no "ß") |
| `app` (browser, 320 × 568 and 1440 × 900) | A full seeded game through the UI; withheld content absent from the DOM before handover, hint, and solution; reload simulation at 7+ points; quit with cancel and with confirm; the card-error and resume-failed screens; axe reports 0 violations and no horizontal overflow on every screen |
| `storybook-*` | The 001 stories plus the new design-system extensions (Notice, DifficultySelector disabled options, PassDeviceScreen secondary action) |

## 3. Manual playthrough

```bash
vp dev
```

Open the printed URL on a phone, or use the devtools device mode at 320 px.

1. **Start**: "Neues Spiel", choose "Einfach", then "Spiel starten". The handover says "Gib das
   Gerät an Spieler 2 weiter … Spieler 1 antwortet."
2. **Turn**: confirm. Only the question is visible. Tap "Hinweis zeigen" and the options A/B/C
   appear. Tap "Lösung zeigen" and the correct option is marked. Tap "Richtig" and the screen
   shows "+2".
3. **Reload** (Cmd+R) on a turn screen with the hint shown. The handover screen appears. After
   confirming, the hint is still shown.
4. **Quit**: tap "Spiel beenden", then "Abbrechen", and the game is unchanged. Tap "Spiel
   beenden", then "Beenden", and the start screen appears. Reload, and the start screen is still
   shown.
5. **Full game**: play 24 quiz turns, the transition ("Die Gedächtnisrunde beginnt"), and 24
   memory turns (cue only, hint on request). The results show both IQs and the winner or
   "Unentschieden".
6. **Offline**: set devtools to offline and play a turn. Everything still works.

## 4. Card files

```bash
mkdir -p cards/private
cp cards/sample-cards.json cards/private/cards.json   # then edit one question
git status --short cards/                               # expected: no output (ignored)
vp dev                                                  # start screen footer: "Eigene Karten"
```

- Break a rule in `cards/private/cards.json`, for example by changing a `cue` to a word that
  isn't in the question. `vp dev` shows "Kartendatei ungültig" with "Karte … : Stichwort … kommt
  in der Frage nicht vor." `vp build` fails with the English message naming the file, the card,
  and the rule.
- Remove cards until fewer than 24 easy cards remain. "Einfach" is disabled with "Zu wenige
  Karten".
- Delete `cards/private/cards.json`. The samples are used again ("Beispielkarten").
- Start a game with the private file, then change a card and reload. The start screen shows
  "Das gespeicherte Spiel konnte nicht fortgesetzt werden."

## 5. Build and Docker gates

```bash
vp build
docker compose build
docker compose up
```

**Expected**: the build succeeds with the sample cards, the Docker build succeeds, and
http://localhost:8080 plays the game. If a private file is present, the image contains it, so
don't push that image anywhere.

## Done

The feature is done when steps 1, 2, and 5 pass (constitution quality gates) and the manual
checks in steps 3 and 4 are confirmed.
