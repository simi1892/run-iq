# Contract: Design Tokens

**Feature**: [../spec.md](../spec.md) | **Research**: [../research.md](../research.md#r10-color-palette-and-contrast)

Tokens are CSS custom properties declared on `:root` in `src/design-system/tokens/tokens.css`.
That file is the **only** place where literal colors, lengths, font stacks, shadows, or
durations may appear (audited, FR-012). Names are stable API; values may be tuned as long as the
audit rules below still pass.

## Color

| Token | Value | Usage |
|-------|-------|-------|
| `--color-ink` | `#000000` | Text, borders, shadows, focus ring |
| `--color-paper` | `#FFF8E7` | Page background |
| `--color-surface` | `#FFFFFF` | Component background (buttons, options, inputs, dialog) |
| `--color-text` | `var(--color-ink)` | Default text |
| `--color-text-muted` | `#4B4B4B` | De-emphasized text (not-correct options, counters) |
| `--color-text-on-strong` | `#FFFFFF` | Text on red, blue, green, and wrong-red |
| `--color-easy` | `#C8102E` | Easy card face, easy difficulty tile |
| `--color-difficult` | `#1D4ED8` | Difficult card face, difficult difficulty tile |
| `--color-category` | `#FFD600` | Category label, primary button |
| `--color-positive` | `#15803D` | "Richtig", correct option marker |
| `--color-negative` | `#B91C1C` | "Falsch", error state |
| `--color-focus` | `var(--color-ink)` | Focus ring |
| `--color-backdrop` | `#000000` at 60 % opacity | Dialog backdrop (only non-opaque color; flat, no blur) |

**Approved text pairs (audit)**: text-on-strong on easy, difficult, positive, and negative; ink
on category, paper, and surface; muted on surface and paper. Each must be ≥ 4.5:1. The focus and
border color (ink) on easy and difficult must be ≥ 3:1.

## Typography

| Token | Value | Usage |
|-------|-------|-------|
| `--font-family` | `"Archivo", system-ui, sans-serif` | All text (self-hosted variable font) |
| `--weight-regular` / `--weight-bold` / `--weight-black` | `450` / `700` / `900` | Body / labels and buttons / display and scores |
| `--text-sm` | `0.875rem` | Counters, helper text |
| `--text-md` | `1rem` | Body (minimum body size) |
| `--text-lg` | `1.25rem` | Buttons, options |
| `--text-xl` | `1.5rem` | Question text |
| `--text-2xl` | `clamp(1.75rem, 6vw, 2.5rem)` | Headings, memory cue |
| `--text-3xl` | `clamp(2.5rem, 12vw, 4rem)` | IQ scores, pass-the-device name |
| `--leading-tight` / `--leading-normal` | `1.1` / `1.45` | Display / body |

## Border and radius

| Token | Value | Usage |
|-------|-------|-------|
| `--border-width` | `3px` | Default component border |
| `--border-width-strong` | `4px` | Cards, selected tile, dialog |
| `--border` | `var(--border-width) solid var(--color-ink)` | Shorthand |
| `--radius-none` | `0` | Cards, labels |
| `--radius-sm` | `4px` | Buttons, inputs, tiles (max allowed 6 px) |

## Shadow (hard, no blur)

| Token | Value | Usage |
|-------|-------|-------|
| `--shadow-offset` | `5px` | Default offset |
| `--shadow-offset-lg` | `8px` | Cards, dialog |
| `--shadow` | `var(--shadow-offset) var(--shadow-offset) 0 0 var(--color-ink)` | Buttons, tiles, options |
| `--shadow-lg` | `var(--shadow-offset-lg) var(--shadow-offset-lg) 0 0 var(--color-ink)` | Cards, dialog |
| `--shadow-pressed` | `0 0 0 0 var(--color-ink)` | Pressed state (element translates by the offset) |

**Audit**: every `box-shadow` value has a blur radius of `0` and no spread. `linear-gradient`,
`radial-gradient`, `conic-gradient`, `backdrop-filter`, and `filter: blur` must not appear
anywhere in `src/`.

## Spacing and sizing

| Token | Value |
|-------|-------|
| `--space-1` / `--space-2` / `--space-3` / `--space-4` | `0.25rem` / `0.5rem` / `0.75rem` / `1rem` |
| `--space-5` / `--space-6` / `--space-8` | `1.5rem` / `2rem` / `3rem` (no `--space-7`) |
| `--size-tap-min` | `2.75rem` (44 px) |
| `--layout-max-width` | `40rem` (comfortable reading width on desktop) |
| `--layout-gutter` | `var(--space-4)` (mobile) and `var(--space-6)` (≥ 48rem) |

## Motion

| Token | Value | Reduced motion |
|-------|-------|----------------|
| `--motion-duration` | `80ms` | `0ms` |
| `--motion-easing` | `ease-out` | n/a |

`@media (prefers-reduced-motion: reduce)` in `tokens.css` sets every `--motion-*` duration to
`0ms` (audited).
