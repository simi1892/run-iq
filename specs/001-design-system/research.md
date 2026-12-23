# Research: Run-IQ Neobrutalist Design System

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-22

All versions were checked against the npm registry, Docker Hub, GHCR, and nodejs.org on
2026-12-22. Every version below is pinned exactly (no `^`/`~`) in `package.json`, and the lockfile
is committed.

## R1. Toolchain: Vite+ and runtime versions

- **Decision**: `vite-plus@1.11.1` (released 2026-12-18). It bundles
  `vite` → `npm:@voidzero-dev/vite-plus-core@8.4.4001` (Vite 8.4.4) and `vitest@5.1.2`.
  Node.js `26.15.1` (Active LTS "Lithium"), pinned in `.node-version`. Package manager
  `pnpm@12.30.1`, pinned in `package.json#packageManager`.
- **Rationale**: latest stable Vite+ that has been out for several days. Its `engines.node`
  (`^22.18.0 || ^24.11.0 || >=26.0.0`) accepts Node 26 LTS. pnpm is the Vite+ default and
  supports the `vite@*` / `vitest@*` overrides that the Vite+ docs prescribe.
- **Alternatives considered**: Node 24 LTS (works, but 26 is the current Active LTS); npm
  (supported, but the Vite+ docs and `vp migrate` treat pnpm as the default path).

## R2. Storybook version and Vite+ compatibility

- **Decision**: Storybook `11.0.8` for all Storybook packages: `storybook`,
  `@storybook/react-vite`, `@storybook/addon-docs`, `@storybook/addon-a11y`, and
  `@storybook/addon-vitest`.
- **Rationale and evidence**:
  - `@storybook/react-vite@11.0.8` and `@storybook/builder-vite@11.0.8` peer on
    `vite: ^6.3.0 || ^7.0.0 || ^8.0.0`. The Vite+ core alias reports `8.4.4001`, so the range is
    satisfied.
  - `@storybook/addon-vitest@11.0.8` peers on `vitest ^4 || ^5`, `@vitest/browser ^4 || ^5`,
    and `@vitest/browser-playwright ^4 || ^5`. Vite+ bundles Vitest `5.1.2`, so these match.
  - `@storybook/react-vite@11.0.8` peers on `typescript ^5.9 || ^6 || ^7`, which matches
    TypeScript 7.1.2.
  - Storybook PR #37496 ("Builder-Vite: Read Vite+ bundled version via package.json", merged
    2026-11-19) fixed issue #37479 (wrong Vite version detected for the Vite+ alias). The fix
    shipped before `11.0.0` (2026-12-01), so `11.0.8` includes it.
  - Storybook already detects vendored Vite+ versions (PR #34509, April 2026).
  - PR #35203 ("Support vite+ projects in storybook init") was closed without merging.
    `storybook init` / `storybook add` may therefore not configure the Vitest addon in a Vite+
    project, so we **configure Storybook manually** (see R7).
- **Alternatives considered**:
  - `11.1.0`: released hours before this research on 2026-12-22. It's a new minor with no
    track record yet, so we skip it for now and upgrade in a later change.
  - `10.6.11` (v10 maintenance line): compatible, but older. A new project should start on the
    current major.

## R3. Resolving `vite` and `vitest` to the Vite+ copies

- **Decision**: Declare pnpm overrides in `pnpm-workspace.yaml`:
  `vite@*: npm:@voidzero-dev/vite-plus-core@8.4.4001` and `vitest@*: 5.1.2`.
- **Rationale**: Storybook's builder and the Vitest addon import `vite` and `vitest` directly.
  The Vite+ docs ("Vite and Overrides") require these overrides so that every package resolves
  the same Vite+ core and a single Vitest copy. The core version must match
  `npm view vite-plus@1.11.1 dependencies.vite`.
- **Alternatives considered**: no overrides. Rejected because Storybook could install a second,
  upstream Vite and Vitest, causing version drift and duplicate test runners.

## R4. UI stack versions

- **Decision**: `react@19.3.1`, `react-dom@19.3.1`, `typescript@7.1.2`,
  `@types/react@19.3.4`, `@types/react-dom@19.3.0`, `@types/node@26.6.12`, and
  `@vitejs/plugin-react@6.3.1`.
- **Rationale**: current stable releases, all within each other's peer ranges. The current
  `create-vite` React template also uses TypeScript `~7.1.2`.
  - `@vitejs/plugin-react@6.4.0` came out on 2026-12-22, so we pin `6.3.1`, which has been
    stable since 2026-12-02. It peers on `vite ^8`.
  - TypeScript 7 is the native compiler. Storybook's default docgen (`react-docgen`) does not
    use the TypeScript JS API, so we keep that default and do **not** enable
    `react-docgen-typescript`.
  - `@types/node` is needed only for the audit tests that read source files.
- **Alternatives considered**: TypeScript 6.0.3. Fallback only, if a tool turns out to need the
  classic TypeScript JS API.

## R5. Styling approach

- **Decision**: Plain CSS with custom properties.
  - `tokens.css` is the **single source** of every design value.
  - `base.css` holds a minimal reset and element defaults (`body`, headings, paragraphs,
    `:focus-visible`).
  - Each component has its own `*.module.css`, scoped with CSS Modules, which Vite supports
    natively with no extra dependency. Component CSS may only reference `var(--…)` tokens.
- **Rationale**: matches "plain CSS with custom properties", needs zero runtime dependencies,
  avoids class-name collisions, and makes the token-only rule (FR-012) easy to audit with a
  simple text scan.
- **Alternatives considered**: global BEM classes (collision risk, harder to audit per
  component); CSS-in-JS or Tailwind (extra dependencies, contradict "plain CSS").

## R6. Fonts (offline)

- **Decision**: Use a single variable font family, **Archivo** (SIL OFL 1.1, weight axis
  100–900), self-hosted as two `woff2` files (latin and latin-ext subsets) committed under
  `src/design-system/fonts/` together with `OFL.txt`. Source: Fontsource
  `@fontsource-variable/archivo@5.3.1`, downloaded once. The fonts are bundled by Vite through
  `@font-face` with `font-display: swap`, plus a system sans-serif fallback stack.
- **Rationale**:
  - The weight 900 gives the bold, oversized display type the neobrutalist look needs.
  - Mid weights keep the question text readable.
  - latin-ext covers all German and Swiss characters.
  - One family means less to download, and committing the files adds no dependency, satisfies
    FR-013 (offline), and keeps the license next to the files.
- **Alternatives considered**:
  - The `@fontsource-variable/archivo` npm dependency: works, but adds a dependency just to
    provide two files.
  - A Google Fonts CDN: rejected, because it violates the offline rule.
  - Space Grotesk: its maximum weight is 700, which is too light for oversized display type.

## R7. Component testing and accessibility checks

- **Decision**: `vp test` runs three Vitest projects defined in `vite.config.ts`:
  1. **`unit`** (Node environment): pure helpers such as `segmentQuestion`, plus static
     **audits**:
     - token contrast pairs meet AA;
     - shadows have no blur;
     - there are no gradients or glass effects;
     - component CSS uses no literal colors or lengths outside `tokens.css`;
     - there is no "ß" in `src/`;
     - no `storybook` / `@storybook/*` imports appear outside `*.stories.tsx` and `.storybook/`;
     - reduced-motion overrides are present.
  2. **`storybook-mobile`** and 3. **`storybook-desktop`**: every story becomes a browser test
     through `@storybook/addon-vitest` (`storybookTest` plugin), running in Chromium via
     `vite-plus/test/browser-playwright` (`@vitest/browser-playwright@5.1.2`,
     `playwright@1.66.1`) at viewports of 320 × 568 and 1440 × 900.
     - **Play functions** (from `storybook/test`: `expect`, `userEvent`, `within`, `fn`) test
       behavior: keyboard operation, the pressed state, emitted callbacks, dialog focus
       handling, and the absence of hidden content.
     - **`@storybook/addon-a11y`** with `parameters.a11y.test = 'error'` runs axe-core on every
       story, and any WCAG 2.2 AA violation fails the test.
     - A global `afterEach` in `.storybook/vitest.setup.ts` asserts there is **no horizontal
       overflow** and that **every interactive element is at least 44 × 44 px** (SC-005).
- **Rationale**:
  - Browser mode exercises real focus, keyboard behavior, and `<dialog>` behavior, which jsdom
    simulates poorly.
  - Stories double as tests, so every documented state is also a tested state (SC-001,
    SC-003).
  - `storybook/test` ships with Storybook, so Testing Library is not needed as a separate
    dependency.
- **Alternatives considered**:
  - jsdom with Testing Library: extra dependencies and unreliable for focus and dialog
    behavior.
  - The Storybook test-runner: deprecated in favor of the Vitest addon.
  - `vitest-axe`: unmaintained (last release 2022), and the a11y addon already bundles axe.

## R8. Accessible primitives without a headless UI library

- **Decision**: Use native elements:
  - `<button>` for buttons and the judge controls;
  - `<fieldset>` with `<input type="radio">` for the difficulty selector, which gives native
    arrow-key behavior;
  - `<dialog>` opened with `showModal()` for the dialog, which provides an inert background,
    Escape handling through a `cancel` event that can be prevented for non-dismissible dialogs,
    and focus return on close;
  - `<input type="text" maxlength="20">` with `<label>`, `aria-describedby`, and
    `aria-invalid` for the name input;
  - an `aria-live="polite"` region for score changes.
- **Rationale**: zero dependencies and the most robust semantics; all target browsers support
  these elements.
- **Alternatives considered**: Radix or React Aria (extra dependencies, not needed for this
  small set of components).

## R9. Icons

- **Decision**: A small inline-SVG `Icon` component (check, cross, hint, arrow, info, alert)
  using `currentColor` and `aria-hidden` by default.
- **Rationale**: works offline, adds no dependency, and inherits color and size from tokens.
- **Alternatives considered**: an icon library (extra dependency for about 6 icons).

## R10. Color palette and contrast

Proposed token values, verified with the WCAG 2.x contrast formula:

| Pair | Ratio | Use |
|------|-------|-----|
| white `#FFFFFF` on easy red `#C8102E` | 5.88:1 | easy card text |
| white `#FFFFFF` on difficult blue `#1D4ED8` | 6.70:1 | difficult card text |
| ink `#000000` on category yellow `#FFD600` | 14.87:1 | category label |
| ink `#000000` on paper `#FFF8E7` | 19.83:1 | page text |
| muted `#4B4B4B` on surface `#FFFFFF` | 8.72:1 | de-emphasized text |
| white `#FFFFFF` on correct green `#15803D` | 5.02:1 | "Richtig" |
| white `#FFFFFF` on wrong red `#B91C1C` | 6.47:1 | "Falsch" |
| ink `#000000` vs easy red / difficult blue | 3.57:1 / 3.13:1 | focus ring and borders (non-text, ≥ 3:1) |

- **Decision**: The focus ring is a thick ink outline with an offset. It works on every surface
  and is recognizable by its shape, not only its color. The exact pairs live in a list that the
  audit test checks and the token docs page displays.
- **Alternatives considered**: black text on light red or blue (fails the "red/blue like the
  card" look); a yellow focus ring (fails the 3:1 non-text contrast on paper).

## R11. Docker and Docker Compose

- **Decision**: One multi-stage `Dockerfile` with two final targets, following the Vite+ Docker
  guide's static SPA recipe (https://viteplus.dev/guide/docker):
  - `deps`: `ghcr.io/voidzero-dev/vite-plus:1.11.1`, then `vp install --frozen-lockfile`.
  - `build-app`: `vp build`, then a check that fails if `dist/` contains Storybook code or
    stories.
  - `build-storybook`: `vp run build-storybook` (static Storybook build).
  - `app`: `nginx:1.30.9-alpine3.24` serving `dist/`.
  - `storybook`: `nginx:1.30.9-alpine3.24` serving `storybook-static/`.

  `compose.yaml` defines the services `app` (port 8080) and `storybook` (port 6006).
  `docker compose up` starts both and `docker compose build` builds both, which is the Docker
  quality gate.
- **Rationale**:
  - Both final images serve only static files. The app image cannot contain Storybook because
    it copies only `dist/` and the build stage checks for it.
  - Pinned tags meet the constitution's "no `latest`" rule. `1.11.1` is the exact GHCR tag
    matching the pinned `vite-plus` version, and `1.30.9-alpine3.24` is the current nginx
    stable release.
- **Alternatives considered**:
  - Running `storybook dev` inside a container: needs bind mounts and a Node runtime image, and
    the Vite+ image is not meant for runtime use.
  - Separate Dockerfiles: duplicate the install stage.
  - Digest pinning: stronger, but tags are acceptable under the constitution and easier to read.

## R12. Keeping Storybook out of production

- **Decision**: Three layers:
  1. The app entry (`index.html` → `src/main.tsx`) imports only `src/design-system/index.ts`,
     which never re-exports stories or docs helpers.
  2. An oxlint `no-restricted-imports` rule forbids `storybook` and `@storybook/*` outside
     `*.stories.tsx` and `.storybook/`, and the audit test checks the same.
  3. The Docker `build-app` stage fails if `dist/` contains Storybook code or stories.
- **Rationale**: satisfies the constitution's Storybook exception and SC-010 with cheap,
  automatic checks.

## R13. App placeholder

- **Decision**: `src/main.tsx` renders one placeholder screen built from design-system
  components ("Run-IQ" title with "Das Spiel folgt bald."). It contains no game flow.
- **Rationale**: `vp build`, the `app` container, and the production-exclusion check need a
  real entry point. Building game screens early would violate Principle VIII.
