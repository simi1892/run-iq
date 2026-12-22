# Feature Specification: Run-IQ Neobrutalist Design System

**Feature Branch**: `001-design-system` (spec directory; no git branch created, work is on `main`)

**Created**: 2026-12-22

**Status**: Draft

**Input**: User description: "Create the Run-IQ design system in neobrutalism style, documented in
Storybook. No game logic. Tokens: colors, typography, borders, hard shadows, spacing. Components:
button, quiz card (easy red, difficult blue, yellow category label, single and double underline),
answer option, score display for two players, Correct/Wrong controls, turn banner, "pass the
device" screen, difficulty selector, dialog. Each component has stories for all its states, works
on a phone first and is keyboard accessible. UI text is German. Done when a developer can build
every game screen from these components alone. It should work on mobile and desktop but is mobile
first."

## User Scenarios & Testing *(mandatory)*

The primary users of this feature are **developers** building the Run-IQ game screens. The
end beneficiaries are the **two players** sharing one device, who will see and touch these
components. The design system contains no game logic: every component only displays the data and
state it is given and reports user interactions back to its caller.

### User Story 1 - Design tokens and button foundation (Priority: P1)

A developer opens the design-system catalog and finds the complete set of design tokens (colors,
typography, borders, corner radii, hard shadows, spacing) with names, values, and intended use,
plus a button component in all its variants and states. They can style any new element using
only these tokens and build every action in the game with the button.

**Why this priority**: every other component is built from the tokens and most interactions are
buttons. Without this foundation nothing else can be built consistently.

**Independent Test**: open the catalog, review the token pages and every button story on a phone
viewport and a desktop viewport; operate each button with touch, mouse, and keyboard only.

**Acceptance Scenarios**:

1. **Given** the catalog is open, **When** the developer views the token documentation, **Then**
   every color, font size and weight, border width, radius, shadow offset, and spacing step is
   listed with its name, value, and usage note, and each text/background color pair intended
   for use shows its contrast ratio.
2. **Given** a button story, **When** the button is pressed by touch, mouse, Enter, or Space,
   **Then** it visibly sinks into its hard shadow (shadow collapses, element shifts by the
   shadow offset) and reports the activation.
3. **Given** a button receives keyboard focus, **When** the developer tabs to it, **Then** a
   clearly visible focus indicator appears that does not rely on color alone.
4. **Given** a disabled button, **When** it is tapped or activated by keyboard, **Then** nothing
   is reported and its disabled state is visible and announced to assistive technology.
5. **Given** the operating system requests reduced motion, **When** a button is pressed,
   **Then** the pressed state is shown without animated transition.

---

### User Story 2 - Quiz card and answer options (Priority: P1)

A developer displays a card exactly as needed for each moment of a turn: the question alone, the
question with its three answer options, the revealed solution, the memory cue alone, the memory
cue with its memory hint, and an optional fun fact. The card is red for easy and blue for
difficult, carries a yellow category label, and states the difficulty in text.

**Why this priority**: the card is the heart of every turn and the component where fairness
(no hidden-information leaks) is most at risk.

**Independent Test**: open each quiz-card and answer-option story with German sample content in
both difficulties and verify what is and is not present on screen and in the accessibility tree.

**Acceptance Scenarios**:

1. **Given** an easy card, **When** it is displayed, **Then** it has a red face, a yellow
   category label, and the text "Einfach"; a difficult card has a blue face and the text
   "Schwierig".
2. **Given** a card in the "question only" state, **When** it is displayed, **Then** neither the
   answer options, the solution, the memory hint (as a separate element), nor the fun fact
   exist anywhere on the page or in the accessibility tree.
3. **Given** a card whose question contains the memory cue and memory hint, **When** the
   "show markings" option is enabled, **Then** the cue is single-underlined and the hint is
   double-underlined within the question text, and both markings are distinguishable without
   color and identified for screen-reader users (e.g. "Stichwort", "Hinweis").
4. **Given** a card in the "memory cue" state, **When** it is displayed, **Then** only the
   single-underlined cue is shown, and the question, options, hint, and solution are absent.
5. **Given** a card in the "memory cue with hint" state, **When** it is displayed, **Then** the
   cue (single underline) and the hint (double underline) are both shown, and nothing else from
   the card is present.
6. **Given** the three answer options in the "hint" state, **When** they are displayed, **Then**
   they appear as A, B, C in the given order with no indication of which is correct.
7. **Given** the answer options in the "solution revealed" state, **When** they are displayed,
   **Then** the correct option is marked by an icon and the text "Richtig" in addition to color,
   and the other two are visually de-emphasized while staying readable at AA contrast.
8. **Given** a card with a fun fact in the "solution revealed" state, **When** it is displayed,
   **Then** the fun fact is shown; a card without a fun fact shows no empty placeholder.

---

### User Story 3 - Game status: score display, turn banner, Correct/Wrong controls (Priority: P2)

A developer shows both players' names and IQ scores, who is currently answering, which round
and card the game is at, and gives the opponent two large controls to judge the answer as
correct or wrong.

**Why this priority**: required on every turn screen and the end screen, but only useful once
the card exists.

**Independent Test**: open each story for the score display, turn banner, and Correct/Wrong
controls and verify all states on a phone and a desktop viewport using touch and keyboard.

**Acceptance Scenarios**:

1. **Given** two players with names and IQ values, **When** the score display is shown, **Then**
   both names and both IQ values are visible side by side on a 320 px wide screen without
   truncating the IQ values.
2. **Given** one player is active, **When** the score display is shown, **Then** the active
   player is indicated by text or icon (e.g. "am Zug") in addition to color.
3. **Given** an IQ value changes, **When** the new value is shown, **Then** the change (e.g.
   "+4", "+2", "−2") is visibly indicated and announced politely to screen-reader users; with
   reduced motion the change appears without animation.
4. **Given** the game has ended, **When** the score display is in its "result" state, **Then**
   it shows the winner ("… gewinnt") or a draw ("Unentschieden") in text, not only by color.
5. **Given** the turn banner, **When** it is shown, **Then** it states the active player's name,
   the round ("Quizrunde" or "Gedächtnisrunde"), and the card progress (e.g. "Karte 3 von 12").
6. **Given** the Correct/Wrong controls, **When** they are shown, **Then** "Richtig" and
   "Falsch" are two large, clearly separated buttons, each with a distinct icon and label so
   color is not the only signal, and each reports its own activation.
7. **Given** the Correct/Wrong controls are disabled, **When** either is activated, **Then**
   nothing is reported and the disabled state is visible and announced.

---

### User Story 4 - Flow components: pass-the-device screen, difficulty selector, name input, dialog (Priority: P2)

A developer builds the moments between turns and around the game: entering both players' names
and choosing the difficulty once before the game, handing the device to the other player, and
confirming important decisions such as quitting a game.

**Why this priority**: needed for fairness (pass the device) and game setup, but these screens
are simpler than the turn screen.

**Independent Test**: open each story and complete each interaction using touch only and using
keyboard only.

**Acceptance Scenarios**:

1. **Given** the pass-the-device screen, **When** it is shown, **Then** it names the player who
   receives the device (e.g. "Gib das Gerät an Anna weiter"), shows no card content at all, and
   offers one confirm button (e.g. "Ich bin Anna – los geht's") that reports confirmation.
2. **Given** the pass-the-device screen with an optional message (e.g. "Die Gedächtnisrunde
   beginnt"), **When** it is shown, **Then** the message appears above the hand-over prompt so
   the same screen can announce a round transition.
3. **Given** the difficulty selector, **When** it is shown, **Then** it offers exactly two
   choices, "Einfach" (red) and "Schwierig" (blue), each identified by text, and exactly one can
   be selected at a time.
4. **Given** the difficulty selector has keyboard focus, **When** the user presses the arrow
   keys, **Then** the selection moves between the two choices, following the standard behavior
   of a single-choice group.
5. **Given** a dialog is opened, **When** it appears, **Then** focus moves into the dialog,
   stays within it while it is open, and returns to the element that opened it when it closes.
6. **Given** an open dialog that allows dismissal, **When** the user presses Escape or chooses
   the cancel action ("Abbrechen"), **Then** the dialog reports dismissal; a dialog marked as
   requiring an explicit choice does not close on Escape or backdrop tap.
7. **Given** the name input, **When** a player types a name, **Then** the text appears in the
   field, its visible label (e.g. "Name Spieler 1") is announced to screen-reader users, and
   input stops at 20 characters with the limit shown.
8. **Given** the name input in its error state, **When** it is shown, **Then** a German error
   message (e.g. "Bitte gib einen Namen ein") appears next to the field, is linked to it for
   screen-reader users, and the error is marked by text and icon, not only by color.

---

### User Story 5 - Reference screen compositions (Priority: P3)

A developer looks at example compositions of every game screen, built only from the design
system's components and tokens with static German sample data, and uses them as a blueprint for
the real game screens.

**Why this priority**: proves the "done" criterion (every game screen can be built from these
components alone) without implementing any game logic.

**Independent Test**: open each reference composition story and confirm it uses no styling or
elements beyond the design-system components, tokens, and layout helpers.

**Acceptance Scenarios**:

1. **Given** the catalog, **When** the developer opens the reference compositions, **Then** there
   is one for each game screen: game setup, pass the device, quiz question, quiz question with
   options (hint), solution reveal with judgement, memory cue, memory cue with hint, round
   transition, game end (win and draw), and quit confirmation.
2. **Given** any reference composition, **When** it is inspected, **Then** it contains no custom
   styling and no element that is not a design-system component or plain text.
3. **Given** any reference composition, **When** it is viewed at 320 px, 390 px, 768 px, and
   1440 px widths, **Then** content is fully usable without horizontal scrolling, and on wide
   screens content stays at a comfortable reading width instead of stretching edge to edge.

---

### Edge Cases

- **Long content**: questions up to 300 characters, answer options up to 80 characters, category
  names up to 30 characters, and player names up to 20 characters wrap cleanly without
  overlapping other elements or being cut off at 320 px width.
- **IQ range**: IQ values from 52 to 196 (the theoretical minimum and maximum for one game)
  display without layout shift between two- and three-digit values.
- **Equal scores**: the score display shows a tie without implying a leader.
- **Cue or hint not found**: if a memory cue or hint is not an exact part of the question text,
  the card still shows the full question text unchanged (without that marking) and does not
  fail; content validation is the responsibility of a later feature.
- **Cue occurs more than once**: only the first occurrence in the question is marked.
- **Missing fun fact**: no empty fun-fact area is shown.
- **Text zoom**: at 200 % browser text zoom, all components remain usable and text does not
  overlap or get clipped.
- **Rapid repeated taps**: a button press reports one activation per tap; disabled components
  report none.
- **Dialog on small screens**: a dialog fits within a 320 × 568 px screen; long content scrolls
  inside the dialog while its actions stay reachable.
- **Reduced motion**: no component relies on animation to convey information.
- **No network**: all fonts and icons display correctly with no internet connection.

## Requirements *(mandatory)*

### Functional Requirements

**General**

- **FR-001**: The design system MUST contain no game logic: no scoring, turn order, shuffling,
  rule enforcement, or storage. Components only display the data and state they receive and
  report user interactions.
- **FR-002**: Every component MUST be documented in the Storybook catalog with one story per
  state listed in this specification, using realistic German sample content.
- **FR-003**: All user-facing text in components and stories MUST be German in Swiss spelling
  and MUST NOT contain the character "ß". Text that varies with game data (names, card content)
  MUST be supplied by the caller.
- **FR-004**: Components MUST be designed mobile-first: fully usable at 320 px width and above,
  adapting to tablet and desktop widths up to at least 1440 px without horizontal scrolling.
- **FR-005**: All interactive elements MUST have tap targets of at least 44 × 44 CSS px.
- **FR-006**: All interactive elements MUST be operable by keyboard alone, follow standard
  keyboard behavior for their role, and show a clearly visible focus indicator.
- **FR-007**: All text MUST meet WCAG 2.2 AA contrast against its background, including text on
  red, blue, and yellow surfaces and in disabled and de-emphasized states.
- **FR-008**: Color MUST never be the only signal: difficulty, correctness, active player,
  selection, and disabled state MUST also be conveyed by text, icon, or shape.
- **FR-009**: When the user prefers reduced motion, components MUST NOT animate; state changes
  appear immediately.
- **FR-010**: Components MUST expose correct names, roles, and states to assistive technology.
- **FR-011**: Components representing hidden information MUST NOT place hidden content on the
  page or in the accessibility tree (not merely visually hide it); content not shown in a state
  is absent in that state.
- **FR-012**: All visual styling MUST come from the design tokens; components MUST NOT use
  one-off colors, sizes, borders, shadows, or spacing values.
- **FR-013**: Fonts and icons MUST be available offline; nothing is loaded from the internet.
- **FR-014**: The catalog and stories MUST be available for development only and MUST NOT be
  part of the production app.

**Design tokens**

- **FR-015**: The design system MUST define tokens for colors, typography (font families, sizes,
  weights, line heights), border widths, corner radii, hard shadows, and spacing, each with a
  documented name, value, and usage.
- **FR-016**: Color tokens MUST include at least: ink (black, for borders and text), paper
  (page background), surface (component background), easy red, difficult blue, category
  yellow, correct (positive), wrong (negative), and focus.
- **FR-017**: Shadow tokens MUST be hard offset shadows with no blur; no gradients, blur, or
  translucent "glass" effects may be defined.
- **FR-018**: Corner radius tokens MUST be square or slightly rounded only.
- **FR-019**: Typography MUST be bold and oversized for headings, card text, and scores, while
  body text stays comfortably readable on a phone.

**Button**

- **FR-020**: The button MUST offer at least a primary and a secondary variant and an option to
  fill the available width.
- **FR-021**: The button MUST show distinct default, hover (on pointer devices), focus,
  pressed, and disabled states; the pressed state visibly sinks into its shadow.
- **FR-022**: The button MUST support a text label with an optional leading icon.

**Quiz card**

- **FR-023**: The quiz card MUST display a red face for easy and a blue face for difficult
  cards, a yellow category label with the category name, and the difficulty as text
  ("Einfach" / "Schwierig").
- **FR-024**: The quiz card MUST support these states: question only; question with answer
  options; solution revealed (options with correct answer marked, optional fun fact); memory
  cue only; memory cue with memory hint.
- **FR-025**: In question states, the card MUST offer an option to show the memory cue as single
  underline and the memory hint as double underline within the question text; markings MUST be
  distinguishable without color and labeled for screen readers.
- **FR-026**: In the memory cue states, the card MUST show the cue with single underline and,
  only in the "with hint" state, the hint with double underline.

**Answer option**

- **FR-027**: An answer option MUST show a letter (A, B, C) and the option text, and support the
  states neutral, revealed correct, and revealed not-correct.
- **FR-028**: Answer options are display-only; they MUST NOT be selectable by the answering
  player, since answers are given aloud.

**Score display**

- **FR-029**: The score display MUST show both players' names and IQ values, indicate the active
  player, indicate the most recent change per player, and support a result state showing
  winner or draw.
- **FR-030**: Score changes MUST be announced politely to screen-reader users.

**Turn banner**

- **FR-031**: The turn banner MUST show the active player's name, the current round, and card
  progress ("Karte X von 12").

**Correct/Wrong controls**

- **FR-032**: The Correct/Wrong controls MUST present "Richtig" and "Falsch" as two large,
  separated buttons with distinct icons, and support an enabled and a disabled state.

**Pass-the-device screen**

- **FR-033**: The pass-the-device screen MUST fill the screen, name the receiving player, show
  no card content, optionally show a round-transition message, and offer one confirm action.

**Difficulty selector**

- **FR-034**: The difficulty selector MUST behave as a single-choice group with two options,
  "Einfach" and "Schwierig", styled to match the respective card colors and labeled by text.

**Dialog**

- **FR-035**: The dialog MUST have a title, body content, and one or two actions; it MUST trap
  focus while open, restore focus on close, and support dismissable and non-dismissable modes.

**Player names**

- **FR-036**: The design system MUST provide a text input component so players can enter their
  names during game setup. It MUST have a visible German label, support the states empty (with
  placeholder), filled, focus, disabled, and error (with a German error message tied to the
  field), and limit input to 20 characters with the limit visible to the user.

**Reference compositions**

- **FR-037**: The catalog MUST include reference compositions of every game screen (see User
  Story 5) built only from design-system components, tokens, and static sample data.
- **FR-038**: The design system MUST provide minimal layout helpers (e.g. screen container,
  vertical stack) so screens can be composed without custom styling.

### Key Entities

- **Design token**: a named design decision (color, typography, border, radius, shadow,
  spacing) with a value and a usage note; the single source of all styling.
- **Component**: a reusable, documented UI building block with defined variants and states.
- **Story**: a documented example of one component in one state, with German sample content.
- **Card display data**: the content a quiz card shows: category, difficulty, question, three
  options, which option is correct, memory cue, memory hint, optional fun fact. Supplied by the
  caller; only the parts allowed in the current state are shown.
- **Player display data**: a player's name, IQ value, whether they are active, and the most
  recent score change.
- **Reference composition**: an example game screen assembled only from components and tokens.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100 % of the 10 listed components have catalog stories covering every state named
  in this specification.
- **SC-002**: All 11 reference game screens (setup, pass the device, quiz question, quiz
  question with options, solution reveal with judgement, memory cue, memory cue with hint, round
  transition, game end win, game end draw, quit confirmation) are built using only
  design-system components and tokens, with zero custom styling.
- **SC-003**: Automated accessibility checks report zero WCAG 2.2 AA violations across all
  stories.
- **SC-004**: Every interactive element in every story can be reached and operated with the
  keyboard alone, verified by a manual keyboard-only walkthrough.
- **SC-005**: At 320 px width, no story or reference screen scrolls horizontally, and 100 % of
  interactive elements measure at least 44 × 44 px.
- **SC-006**: A style audit finds zero styling values outside the token definitions.
- **SC-007**: Zero occurrences of "ß" and zero English user-facing strings in components and
  stories.
- **SC-008**: In "question only" and "memory cue" states, a page inspection finds zero
  occurrences of the options, solution, memory hint, or fun fact text.
- **SC-009**: A developer unfamiliar with the project can assemble a new game screen from the
  catalog in under 30 minutes without writing custom styles.
- **SC-010**: The production app build contains no catalog or story content.

## Assumptions

- Developers are the primary users; players benefit indirectly through the finished screens.
- The design system ships with light appearance only; a dark theme is out of scope.
- Wording such as "am Zug", "Gib das Gerät an … weiter", "Hinweis anzeigen", "Lösung zeigen",
  "Richtig", "Falsch", "Einfach", "Schwierig", "Quizrunde", "Gedächtnisrunde", "Unentschieden",
  and "Abbrechen" is the default German copy; final copy can be adjusted later.
- Buttons for "Hinweis anzeigen" and "Lösung zeigen" are standard buttons, not separate
  components.
- The round-transition screen reuses the pass-the-device screen with a message, and the game-end
  screen reuses the score display's result state; no extra components are needed for them.
- Answer options are always exactly three, matching the content rules in the constitution.
- Whether question text shows cue and hint markings during the quiz round is a game-flow
  decision made later; the card supports both.
- Players enter their names at setup (clarified 2026-12-22). What happens with empty or
  duplicate names is a game-flow decision; the name input only displays the error state it is
  given.
- Layout helpers are minimal and exist only to avoid custom styling in screens.
- Supported browsers are current versions of mobile Safari, Chrome, Firefox, and Edge.
- Card content validation, game state, persistence, and the Docker setup are out of scope for
  this feature.
