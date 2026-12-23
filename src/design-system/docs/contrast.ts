/**
 * WCAG 2.x contrast helpers and the approved token pairs.
 * Shared by the token docs story and the token audit test.
 */

export interface ContrastPair {
  foreground: string;
  background: string;
  minimum: number;
  usage: string;
}

export const approvedPairs: readonly ContrastPair[] = [
  {
    foreground: "--color-text-on-strong",
    background: "--color-easy",
    minimum: 4.5,
    usage: "Text auf einfacher Karte",
  },
  {
    foreground: "--color-text-on-strong",
    background: "--color-difficult",
    minimum: 4.5,
    usage: "Text auf schwieriger Karte",
  },
  {
    foreground: "--color-text-on-strong",
    background: "--color-positive",
    minimum: 4.5,
    usage: "Richtig",
  },
  {
    foreground: "--color-text-on-strong",
    background: "--color-negative",
    minimum: 4.5,
    usage: "Falsch und Fehler",
  },
  {
    foreground: "--color-ink",
    background: "--color-category",
    minimum: 4.5,
    usage: "Kategorie und Hauptknopf",
  },
  { foreground: "--color-ink", background: "--color-paper", minimum: 4.5, usage: "Seitentext" },
  {
    foreground: "--color-ink",
    background: "--color-surface",
    minimum: 4.5,
    usage: "Text auf Flächen",
  },
  {
    foreground: "--color-text-muted",
    background: "--color-surface",
    minimum: 4.5,
    usage: "Gedämpfter Text auf Flächen",
  },
  {
    foreground: "--color-text-muted",
    background: "--color-paper",
    minimum: 4.5,
    usage: "Gedämpfter Text auf Papier",
  },
  {
    foreground: "--color-ink",
    background: "--color-easy",
    minimum: 3,
    usage: "Rahmen und Fokus auf Rot",
  },
  {
    foreground: "--color-ink",
    background: "--color-difficult",
    minimum: 3,
    usage: "Rahmen und Fokus auf Blau",
  },
];

function parseHex(hex: string): [number, number, number] {
  const value = hex.trim().replace(/^#/, "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((c) => c + c)
          .join("")
      : value;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    throw new Error(`Unsupported color: ${hex}`);
  }
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
