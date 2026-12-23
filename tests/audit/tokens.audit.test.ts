import { describe, expect, it } from "vite-plus/test";
import { approvedPairs, contrastRatio } from "../../src/design-system/docs/contrast.ts";
import { readRepoFile, stripCssComments } from "./fs-utils.ts";

const TOKENS_PATH = "src/design-system/tokens/tokens.css";

const requiredTokens = [
  "--color-ink",
  "--color-paper",
  "--color-surface",
  "--color-text",
  "--color-text-muted",
  "--color-text-on-strong",
  "--color-easy",
  "--color-difficult",
  "--color-category",
  "--color-positive",
  "--color-negative",
  "--color-focus",
  "--color-backdrop",
  "--font-family",
  "--weight-regular",
  "--weight-bold",
  "--weight-black",
  "--text-sm",
  "--text-md",
  "--text-lg",
  "--text-xl",
  "--text-2xl",
  "--text-3xl",
  "--leading-tight",
  "--leading-normal",
  "--border-width",
  "--border-width-strong",
  "--border",
  "--radius-none",
  "--radius-sm",
  "--shadow-offset",
  "--shadow-offset-lg",
  "--shadow",
  "--shadow-lg",
  "--shadow-pressed",
  "--space-1",
  "--space-2",
  "--space-3",
  "--space-4",
  "--space-5",
  "--space-6",
  "--space-8",
  "--size-tap-min",
  "--layout-max-width",
  "--layout-gutter",
  "--motion-duration",
  "--motion-easing",
];

interface ParsedTokens {
  root: Map<string, string>;
  reducedMotion: Map<string, string>;
}

function declarations(block: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const match of block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    const [, name, value] = match;
    if (name && value) map.set(name, value.trim());
  }
  return map;
}

function parseTokens(): ParsedTokens {
  const css = stripCssComments(readRepoFile(TOKENS_PATH));
  const reducedMatch = css.match(
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*:root\s*\{([^}]*)\}\s*\}/,
  );
  const withoutMedia = css.replace(/@media[^{]*\{\s*:root\s*\{[^}]*\}\s*\}/g, "");
  const rootMatch = withoutMedia.match(/:root\s*\{([^}]*)\}/);
  return {
    root: declarations(rootMatch?.[1] ?? ""),
    reducedMotion: declarations(reducedMatch?.[1] ?? ""),
  };
}

function resolve(tokens: Map<string, string>, value: string, depth = 0): string {
  if (depth > 10) throw new Error(`Token reference too deep: ${value}`);
  return value.replace(/var\((--[\w-]+)\)/g, (_, name: string) => {
    const referenced = tokens.get(name);
    if (referenced === undefined) throw new Error(`Unknown token ${name}`);
    return resolve(tokens, referenced, depth + 1);
  });
}

function toPx(value: string): number {
  const match = value.trim().match(/^(-?\d*\.?\d+)(px|rem)?$/);
  if (!match?.[1]) throw new Error(`Not a simple length: ${value}`);
  return match[2] === "rem" ? Number(match[1]) * 16 : Number(match[1]);
}

describe("design tokens", () => {
  const { root, reducedMotion } = parseTokens();

  it("declares every token from the tokens contract", () => {
    const missing = requiredTokens.filter((name) => !root.has(name));
    expect(missing).toEqual([]);
  });

  it.each(approvedPairs)(
    "$foreground on $background reaches $minimum:1",
    ({ foreground, background, minimum }) => {
      const fg = resolve(root, `var(${foreground})`);
      const bg = resolve(root, `var(${background})`);
      expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(minimum);
    },
  );

  it("uses hard shadows only: blur 0 and no spread", () => {
    const shadows = [...root.keys()].filter(
      (name) => name.startsWith("--shadow") && !name.startsWith("--shadow-offset"),
    );
    expect(shadows.length).toBeGreaterThan(0);
    for (const name of shadows) {
      const parts = resolve(root, `var(${name})`).split(/\s+/);
      expect(parts, name).toHaveLength(5);
      expect(toPx(parts[2] ?? ""), `${name} blur`).toBe(0);
      expect(toPx(parts[3] ?? ""), `${name} spread`).toBe(0);
    }
  });

  it("keeps corners square or slightly rounded (at most 6px)", () => {
    const radii = [...root.keys()].filter((name) => name.startsWith("--radius-"));
    for (const name of radii) {
      expect(toPx(resolve(root, `var(${name})`)), name).toBeLessThanOrEqual(6);
    }
  });

  it("sets every motion duration to 0ms for reduced motion", () => {
    const durations = [...root.keys()].filter(
      (name) => name.startsWith("--motion-") && name.includes("duration"),
    );
    expect(durations.length).toBeGreaterThan(0);
    for (const name of durations) {
      expect(reducedMotion.get(name), name).toBe("0ms");
    }
  });

  it("keeps body text at 16px or larger", () => {
    expect(toPx(resolve(root, "var(--text-md)"))).toBeGreaterThanOrEqual(16);
  });

  it("uses 44px minimum tap targets", () => {
    expect(toPx(resolve(root, "var(--size-tap-min)"))).toBeGreaterThanOrEqual(44);
  });
});
