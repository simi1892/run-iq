import { describe, expect, it } from "vite-plus/test";
import { listFiles, readRepoFile } from "./fs-utils.ts";

// Swiss spelling: the sharp s must never appear in UI text or sample content.
const SHARP_S = "\u00df";

describe("Swiss German copy", () => {
  const files = listFiles("src", (path) => /\.(ts|tsx|css|json|md|html)$/.test(path));

  it.each(files)("%s contains no sharp s", (path) => {
    expect(readRepoFile(path).includes(SHARP_S)).toBe(false);
  });
});
