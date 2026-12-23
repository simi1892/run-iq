# Feature Specification: Run-IQ Local Game

**Feature Branch**: `002-local-game` (spec directory; no git branch created, work is on `main`)

**Created**: 2026-12-23

**Status**: Draft

**Input**: User description: "Build the Run-IQ game using only the design system from feature 001
and the game rules in the constitution. Flow: start screen, choose difficulty, quiz round (24
turns), transition screen, memory round (24 turns), results with both IQs and the winner or a
draw. Each turn: pass the device to the opponent, who reads the prompt aloud, shows the hint only
if the player asks, reveals the solution and taps Correct or Wrong. Then show the score change.
The players are "Spieler 1" and "Spieler 2"; Spieler 1 starts both rounds. A reload resumes the
game. Quitting needs confirmation. Cards come from a JSON file (fields: id, category, difficulty,
question, cue, hint, options, correctIndex, optional funFact). Invalid files show a clear error.
Ship 48 original sample cards, 24 per difficulty; a private card file replaces them if present."

## Roles and Terms

- **Spieler 1 / Spieler 2**: the two players sharing one device. Names are fixed.
- **Answering player**: the player whose turn it is. They answer aloud and never hold the device
  during their own turn.
- **Reader**: the opponent of the answering player. During the turn the reader holds the device,
  reads the prompt aloud, shows the hint on request, reveals the solution, and judges the answer.
- **Prompt**: in the quiz round, the card's question. In the memory round, the card's cue (the
  single-underlined part of the question).
- **Hint**: in the quiz round, the three answer options. In the memory round, the card's hint
  (the double-underlined part of the question).
- **Solution**: the card's correct option (plus the full question and an optional fun fact).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Play the quiz round (Priority: P1)

Two people open Run-IQ on one phone, start a new game, and choose the difficulty. The app deals
24 unique cards, 12 per player. For each turn it asks them to pass the device to the reader. The
reader confirms, reads the question aloud, shows the three options only if the answering player
asks for help, reveals the solution, and taps "Richtig" or "Falsch". The app shows the score
change and the updated IQs, then moves to the next turn. Turns alternate strictly, starting with
Spieler 1.

**Why this priority**: the quiz round is the core of the game and the smallest playable slice.

**Independent Test**: start a game with the sample cards, play all 24 quiz turns with a mix of
answers with and without hint, and check that each score change and the turn order match the
constitution's rules.

**Acceptance Scenarios**:

1. **Given** no game is in progress, **When** the app opens, **Then** the start screen shows the
   title "Run-IQ" and a "Neues Spiel" action.
2. **Given** the player taps "Neues Spiel", **When** the difficulty screen appears, **Then** they
   can choose "Einfach" or "Schwierig", and the game starts only after a choice is made.
3. **Given** a game has just started, **When** the first turn begins, **Then** a pass-the-device
   screen asks to hand the device to Spieler 2 as reader for Spieler 1's question, and shows no
   card content.
4. **Given** the reader confirms the hand-over, **When** the turn screen appears, **Then** it
   shows the answering player, "Quizrunde", the card progress ("Karte 1 von 12"), both IQs, and
   the question only. The options, solution, and fun fact are not shown.
5. **Given** the question is shown, **When** the reader taps "Hinweis zeigen", **Then** the three
   options appear as A, B, C without marking the correct one, and the turn is recorded as "with
   hint".
6. **Given** the question is shown (with or without hint), **When** the reader taps "Lösung
   zeigen", **Then** the correct option is marked, the fun fact appears if the card has one, the
   "Hinweis zeigen" action is no longer available, and "Richtig" / "Falsch" become available.
7. **Given** the solution is shown, **When** the reader taps "Richtig" without a hint having been
   shown, **Then** the answering player's IQ increases by 4 and the change "+4" is shown.
8. **Given** the solution is shown after the hint, **When** the reader taps "Richtig", **Then**
   the answering player's IQ increases by 2 and "+2" is shown.
9. **Given** the solution is shown (with or without hint), **When** the reader taps "Falsch",
   **Then** the answering player's IQ decreases by 2 and "−2" is shown.
10. **Given** the score change is shown, **When** the reader taps "Weiter", **Then** the next turn
    belongs to the other player and starts with a pass-the-device screen.
11. **Given** turn 24 of the quiz round is judged, **When** the reader taps "Weiter", **Then** the
    transition screen appears instead of another quiz turn.

---

### User Story 2 - Play the memory round and see the result (Priority: P1)

After the quiz round, a transition screen shows both IQs and announces the memory round. The same
24 cards are reshuffled and dealt again, 12 per player, regardless of who had them before.
Spieler 1 starts again. In each turn the reader sees only the cue, shows the hint only on
request, reveals the solution, and judges. After 24 memory turns the results screen shows both
IQs and the winner, or a draw.

**Why this priority**: without the memory round and the result, the game isn't complete. Together
with User Story 1 it forms the MVP.

**Independent Test**: play a full game and check that the memory round uses exactly the same 24
cards, that each player gets 12 memory cards, that scoring matches the rules, and that the result
names the player with the higher IQ, or a draw if the IQs are equal.

**Acceptance Scenarios**:

1. **Given** the quiz round is complete, **When** the transition screen appears, **Then** it shows
   both IQs, announces "Die Gedächtnisrunde beginnt", and offers to continue. Continuing leads to
   a pass-the-device screen for Spieler 1's first memory turn (reader: Spieler 2).
2. **Given** a memory turn after the hand-over, **When** the turn screen appears, **Then** it
   shows "Gedächtnisrunde", the card progress, both IQs, and only the single-underlined cue. The
   question, options, hint, and solution are not shown.
3. **Given** the cue is shown, **When** the reader taps "Hinweis zeigen", **Then** the
   double-underlined hint appears next to the cue and the turn is recorded as "with hint".
4. **Given** a memory turn, **When** the reader taps "Lösung zeigen", **Then** the full question
   and the correct option are shown (plus the fun fact if present) and "Richtig" / "Falsch" become
   available.
5. **Given** a memory turn is judged, **When** the result is applied, **Then** the score changes by
   +4 (correct, no hint), +2 (correct after hint), or −2 (wrong), exactly as in the quiz round.
6. **Given** the 24th memory turn is judged, **When** the reader taps "Weiter", **Then** the
   results screen shows both final IQs and "Spieler X gewinnt", or "Unentschieden" when the IQs
   are equal.
7. **Given** the results screen, **When** a player taps "Neues Spiel", **Then** the finished game
   is cleared and the difficulty choice appears.

---

### User Story 3 - Resume after reload (Priority: P2)

Someone accidentally reloads the page, closes the tab, or the phone kills the browser. When Run-IQ
is opened again on the same device and browser, the game continues exactly where it was, without
revealing anything the answering player isn't entitled to see.

**Why this priority**: a 48-turn game is long, and losing it to a reload ruins the evening.

**Independent Test**: reload at each step of a turn (pass screen, prompt, hint shown, solution
shown, score change), at the transition screen, and at the results screen, and check that the
game resumes with identical scores, cards, progress, and turn state.

**Acceptance Scenarios**:

1. **Given** a game in progress, **When** the page is reloaded, **Then** the game resumes on the
   pass-the-device screen for the current reader. After confirmation, the turn shows exactly the
   state it had before (prompt only, hint shown, or solution shown).
2. **Given** the hint or solution was already shown before the reload, **When** the game resumes,
   **Then** it stays shown, so a reload can't undo a hint request or hide a revealed solution.
3. **Given** a turn was judged and its score change was being shown, **When** the page is
   reloaded, **Then** the judgement is not applied twice, and the game continues with the next
   turn's pass-the-device screen.
4. **Given** the transition screen or the results screen was shown, **When** the page is
   reloaded, **Then** the same screen appears again with the same IQs.
5. **Given** the saved game can't be restored (unreadable, from an incompatible app version, or
   its cards are no longer available), **When** the app opens, **Then** it explains in German that
   the saved game couldn't be resumed and offers "Neues Spiel".

---

### User Story 4 - Quit with confirmation (Priority: P2)

During a game, players can end it early. A confirmation dialog prevents an accidental tap from
destroying the game.

**Why this priority**: protects long games from accidental loss, but isn't needed to play.

**Independent Test**: from each in-game screen, start quitting, cancel, and check that the game is
unchanged. Then confirm and check that the start screen appears and that a reload doesn't bring
the game back.

**Acceptance Scenarios**:

1. **Given** any in-game screen (pass the device, turn, score change, transition), **When** a
   player taps "Spiel beenden", **Then** a dialog asks "Spiel wirklich beenden?" and states that
   the game will be lost.
2. **Given** the quit dialog is open, **When** the player chooses "Abbrechen" or presses Escape,
   **Then** the dialog closes and the game continues unchanged, without revealing any additional
   card content.
3. **Given** the quit dialog is open, **When** the player confirms "Beenden", **Then** the saved
   game is deleted and the start screen appears. A reload shows the start screen.

---

### User Story 5 - Card files: samples, private file, and clear errors (Priority: P2)

The app ships with 48 original sample cards (24 easy, 24 difficult), so it works out of the box.
The owner can put a private card file in a known, git-ignored location; it then replaces the
samples entirely. Any card file is checked, and if it's invalid the app shows a clear German
error naming each problem instead of starting a game with broken content.

**Why this priority**: the sample cards are needed for User Stories 1 and 2 (they ship with the
MVP), while private files and error reporting make the app usable with the owner's own cards.

**Independent Test**: run the app with the sample cards, then with a valid private file, then
with private files that each break one rule, and check that the right cards are used or the
right error is shown.

**Acceptance Scenarios**:

1. **Given** no private card file is present, **When** a game is started, **Then** its 24 cards
   come from the shipped sample cards of the chosen difficulty.
2. **Given** a valid private card file is present, **When** a game is started, **Then** its cards
   come only from the private file. No sample card appears.
3. **Given** the active card file is invalid, **When** the app is built or opened, **Then** the
   build fails with a message naming the file, the card id (or position), and the broken rule, and
   the app (if running) shows a German error screen listing each problem. No game can be started.
4. **Given** a valid card file has fewer than 24 usable cards (cards with distinct cues) for a
   difficulty, **When** the difficulty screen is shown, **Then** that difficulty can't be chosen
   and the screen explains why in German. If neither difficulty is playable, an error screen is
   shown instead.
5. **Given** a card file with more than 24 usable cards of a difficulty, **When** a game starts,
   **Then** 24 of them are chosen at random, with no two cards sharing a cue.

---

### Edge Cases

- **Double taps**: tapping "Richtig", "Falsch", "Hinweis zeigen", or "Weiter" twice quickly has
  the effect of a single tap. A turn is judged exactly once.
- **Judging before the solution**: "Richtig" and "Falsch" aren't available until the solution is
  shown, and "Hinweis zeigen" isn't available after it is shown.
- **Low or high scores**: IQ has no floor or ceiling. Possible values range from 52 to 196.
- **Equal IQs** at the end: shown as "Unentschieden" with no winner.
- **Storage unavailable** (for example, a private browsing mode that blocks storage): the game can
  still be played, and a German notice says that a reload won't resume it.
- **Card file changed between sessions**: if a saved game refers to cards that no longer exist or
  have changed, it isn't resumed (see User Story 3, scenario 5).
- **Two tabs**: only one game per browser is supported. If two tabs are open, the most recently
  saved state wins.
- **Browser back button**: leaving and returning to the app resumes the saved game like a reload.
- **Pool exactly 24**: with the sample cards every game uses all 24 cards of the difficulty, only
  in a different random order and distribution.
- **Duplicate cues in a file**: allowed in the file, but no game may contain two cards with the
  same cue. Cues are compared without regard to upper/lower case and surrounding spaces.
- **Cue or hint appears more than once in the question**: valid. The first occurrence is marked.
- **Empty or missing private file location**: treated as "no private file". The samples are used.
- **Unreadable JSON** (syntax error) in the active card file: an error with the file name and the
  location of the syntax error.

## Requirements *(mandatory)*

### Functional Requirements

**Flow and screens**

- **FR-001**: The app MUST provide these screens: start, difficulty selection, pass the device,
  turn (quiz and memory), score change, round transition, results, quit confirmation (dialog),
  card-file error, and "saved game couldn't be resumed".
- **FR-002**: Every screen MUST be built only from the components and tokens of the Run-IQ
  design system (feature 001). If a screen needs something the design system lacks, the design
  system MUST be extended first (with stories), rather than styling the screen ad hoc.
- **FR-003**: All UI text MUST be German in Swiss spelling (no "ß"). The players MUST be called
  "Spieler 1" and "Spieler 2". Name entry is not offered.

**Game setup**

- **FR-004**: A new game MUST start with both players at IQ 100.
- **FR-005**: The difficulty MUST be chosen once per game, before the first turn, and MUST NOT
  change during the game.
- **FR-006**: The app MUST select 24 distinct cards of the chosen difficulty with pairwise
  distinct cues, and deal them randomly, 12 to each player, for the quiz round.
- **FR-007**: For the memory round, the app MUST reshuffle the same 24 cards and deal them
  randomly, 12 to each player, independent of the quiz-round deal.

**Turns**

- **FR-008**: Turns MUST alternate strictly. In both rounds, Spieler 1 answers the first turn
  (which, with 24 turns per round, keeps strict alternation across the round transition).
- **FR-009**: Every turn MUST begin with a pass-the-device screen that names the reader who
  receives the device and the answering player, and shows no card content. The turn's card
  content MUST appear only after the reader confirms.
- **FR-010**: A quiz turn MUST initially show only the question. A memory turn MUST initially
  show only the cue.
- **FR-011**: The hint (quiz: the three options; memory: the hint) MUST appear only after the
  reader taps "Hinweis zeigen". The request MUST be recorded for the turn and MUST be impossible
  after the solution is shown.
- **FR-012**: The solution MUST appear only after the reader taps "Lösung zeigen". "Richtig" and
  "Falsch" MUST be available only while the solution is shown.
- **FR-013**: Content not yet revealed MUST NOT be present on the page at all (not merely hidden).
- **FR-014**: After each judgement, the app MUST show the score change (+4, +2, or −2) and both
  updated IQs before the next turn starts.

**Scoring and end**

- **FR-015**: Scoring MUST be identical in both rounds and for both difficulties: correct without
  hint +4, correct after hint +2, wrong −2 (with or without hint). No other score changes exist.
- **FR-016**: After the 24th quiz turn, the app MUST show the transition screen with both IQs
  before the memory round.
- **FR-017**: After the 24th memory turn, the app MUST show the results screen with both final IQs
  and either the winner (higher IQ) or "Unentschieden" (equal IQ).

**Persistence and quitting**

- **FR-018**: The app MUST save the game on the device after every action, and on opening MUST
  resume a saved game automatically, as described in User Story 3.
- **FR-019**: A resumed game MUST start at a pass-the-device screen (or the transition or results
  screen, if that was the current screen), never directly on revealed card content.
- **FR-020**: Hint requests, solution reveals, and judgements MUST survive a reload unchanged. A
  reload MUST NOT apply a judgement twice or undo it.
- **FR-021**: A saved game that can't be restored MUST be discarded with a German explanation,
  never partially restored.
- **FR-022**: Quitting MUST require confirmation in a dialog. Confirming deletes the saved game
  and returns to the start screen. Cancelling changes nothing.
- **FR-023**: When storage isn't available, the game MUST remain playable and MUST show a notice
  that it won't survive a reload.

**Card content**

- **FR-024**: Cards MUST be read from a JSON card file, kept separate from code. Each card MUST
  have: `id`, `category`, `difficulty` (`easy` or `difficult`), `question`, `cue`, `hint`,
  `options`, `correctIndex`, and optionally `funFact`.
- **FR-025**: A card file MUST be rejected if any of these rules is broken:
  - the file is valid JSON with the expected structure;
  - all required fields are present with the right types, and there are no unknown fields;
  - `id` values are non-empty and unique within the file;
  - `difficulty` is `easy` or `difficult`;
  - `category` is 1–30 characters;
  - `question` is 1–300 characters;
  - `options` has exactly 3 distinct, non-empty entries of at most 80 characters each;
  - `correctIndex` is 0, 1, or 2;
  - `cue` and `hint` are non-empty and each is an exact part of `question`;
  - `funFact`, if present, is non-empty.
- **FR-026**: Card files MUST be validated when the app is built and again when it loads. An
  invalid file MUST stop the build with a message naming the file, each affected card (id or
  position), and each broken rule. The running app MUST show these problems on a German error
  screen. Invalid cards MUST NOT be silently skipped.
- **FR-027**: A difficulty MUST be selectable only if the active card file contains at least 24
  cards of that difficulty with pairwise distinct cues (compared ignoring case and surrounding
  spaces).
- **FR-028**: The repository MUST ship 48 original sample cards (24 easy, 24 difficult), written
  for Run-IQ in German Swiss spelling, with distinct cues within each difficulty. They MUST pass
  all rules in FR-025.
- **FR-029**: If a private card file is present at the documented, git-ignored location, it MUST
  replace the sample cards entirely. The private file MUST NOT be committable by default (it is
  ignored by version control).

**Quality**

- **FR-030**: The full game MUST work without an internet connection.
- **FR-031**: Every game screen MUST be usable on phones from 320 px width up to desktop, by touch
  and by keyboard, and MUST meet WCAG 2.2 AA (per the constitution and feature 001).

### Key Entities

- **Card**: one card side from the card file. It has an id, category, difficulty, question, cue,
  hint, three options, the index of the correct option, and an optional fun fact.
- **Card file**: the active set of cards: either the shipped samples or the private file.
- **Game**: one complete play-through. It holds the difficulty, the 24 selected cards, the
  quiz-round and memory-round deals, both players' IQs, the current round, the current turn, and
  the current screen.
- **Turn**: one card answered by one player in one round. It records the answering player, the
  card, whether the hint was shown, whether the solution was shown, and the judgement with its
  score change.
- **Player**: Spieler 1 or Spieler 2, with a current IQ.
- **Saved game**: the stored copy of the current game, including a format version, used to
  resume after a reload.
- **Validation problem**: one broken rule, with the file, the card id or position, and a
  description.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Two first-time players complete a full game (48 turns) from the start screen to the
  results without outside help.
- **SC-002**: A turn without hint takes at most 4 taps in the app (confirm hand-over, show
  solution, judge, continue), and at most 5 with the hint.
- **SC-003**: Across all scoring paths in both rounds, 100 % of score changes match the
  constitution's rules (+4 / +2 / −2), and the final result names the higher IQ or a draw in
  100 % of tested games.
- **SC-004**: In 1,000 simulated games, every game uses 24 distinct cards with distinct cues, the
  memory round uses exactly the same 24 cards, each player gets exactly 12 cards per round, and
  no player ever has two consecutive turns.
- **SC-005**: Reloading at every resumable point of a turn and round (at least 7 distinct points)
  restores identical IQs, cards, progress, and hint/solution state in 100 % of cases, and never
  shows card content before the hand-over is confirmed.
- **SC-006**: Before a hand-over is confirmed, and before "Hinweis zeigen" / "Lösung zeigen" are
  tapped, a page inspection finds 0 occurrences of the withheld content.
- **SC-007**: For each rule in FR-025, a card file breaking only that rule produces an error that
  names the card and the rule, and 0 games can be started with invalid content.
- **SC-008**: A full game can be played with the network switched off.
- **SC-009**: Every game screen has 0 automated accessibility violations and no horizontal
  scrolling at 320 px width.
- **SC-010**: An accidental single tap can never end a game. Ending a game always takes a
  confirmed dialog.

## Assumptions

- **Device roles**: during each turn the reader holds the device and the answering player doesn't
  look at it, so the device changes hands before every turn. The pass-the-device screen names
  both roles (e.g. "Gib das Gerät an Spieler 2 weiter. Spieler 2 liest vor, Spieler 1 antwortet.").
- **Turn order and the constitution**: "Spieler 1 starts both rounds" is consistent with the
  constitution's strict alternation. The quiz round's 24th turn belongs to Spieler 2, so Spieler 1
  answering the first memory turn is not a consecutive turn.
- **Fixed names**: this feature uses fixed names. The name input from feature 001 stays in the
  design system but isn't used by the MVP.
- **Markings in the quiz round**: the reader sees the question with the cue single-underlined and
  the hint double-underlined, as on the physical card. The answering player doesn't see the
  screen.
- **Private file mechanism**: the private card file sits at a fixed, git-ignored location in the
  project and is picked up when the app is built or started in development. There is no in-app
  file upload. A Docker image built with a private file contains it and must not be published.
- **Format version**: the card file format may carry a format version for future changes. The
  exact structure (for example, a list of cards inside a wrapper object) is decided in planning.
- **Who sees the results**: both players look at the results screen together. No hand-over is
  needed for the transition and results screens.
- **One game at a time**: only one saved game exists per browser. Starting a new game replaces it.
- **Out of scope**: player names, statistics or history across games, sound, multiple devices,
  video calls (roadmap phases 2 and 3), and editing cards in the app.
