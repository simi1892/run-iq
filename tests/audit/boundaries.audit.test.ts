import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { listFiles, readRepoFile, repoRoot } from "./fs-utils.ts";

const storybookImport =
  /from\s+["'](storybook|@storybook\/)[^"']*["']|import\(\s*["'](storybook|@storybook\/)/;

describe("Storybook stays out of app code", () => {
  const appFiles = listFiles(
    "src",
    (path) => /\.(ts|tsx)$/.test(path) && !path.endsWith(".stories.tsx"),
  );

  it.each(appFiles)("%s does not import Storybook", (path) => {
    expect(readRepoFile(path)).not.toMatch(storybookImport);
  });
});

describe("design-system public API", () => {
  const indexPath = "src/design-system/index.ts";

  it("exports no stories, docs, compositions or sample data", () => {
    if (!existsSync(join(repoRoot, indexPath))) return;
    const source = readRepoFile(indexPath);
    expect(source).not.toMatch(/\/(docs|compositions|sample-data)\/|\.stories/);
  });
});
