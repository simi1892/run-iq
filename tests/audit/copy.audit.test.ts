import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { listFiles, readRepoFile, repoRoot } from "./fs-utils.ts";

// Swiss spelling: the sharp s must never appear in UI text or sample content.
const SHARP_S = "\u00df";
const sampleCards = "cards/sample-cards.json";

describe("Swiss German copy", () => {
  const files = listFiles("src", (path) => /\.(ts|tsx|css|json|md|html)$/.test(path));
  if (existsSync(join(repoRoot, sampleCards))) files.push(sampleCards);

  it.each(files)("%s contains no sharp s", (path) => {
    expect(readRepoFile(path).includes(SHARP_S)).toBe(false);
  });
});
