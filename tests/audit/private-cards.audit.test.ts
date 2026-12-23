import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vite-plus/test";
import { repoRoot } from "./fs-utils.ts";

// Constitution Principle IV: private card content never enters Git.
function checkIgnore(path: string): number | null {
  return spawnSync("git", ["check-ignore", "-q", path], { cwd: repoRoot }).status;
}

describe("private card file", () => {
  it("cards/private/cards.json is ignored by Git", () => {
    expect(checkIgnore("cards/private/cards.json")).toBe(0);
  });

  it("cards/private/README.md is tracked", () => {
    expect(checkIgnore("cards/private/README.md")).toBe(1);
  });
});
