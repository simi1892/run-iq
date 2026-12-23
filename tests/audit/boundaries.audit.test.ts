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

describe("reference compositions use only the public design-system API", () => {
  const dir = "src/design-system/compositions";
  const files = existsSync(join(repoRoot, dir)) ? listFiles(dir) : [];
  const allowedImport =
    /^(\.\.\/index|\.\.\/sample-data\/[\w-]+|storybook\/[\w/-]+|@storybook\/[\w/-]+)$/;

  it("contains exactly 11 composition stories", () => {
    expect(files.filter((path) => path.endsWith(".stories.tsx"))).toHaveLength(11);
    expect(files.every((path) => path.endsWith(".stories.tsx"))).toBe(true);
  });

  it.each(files)("%s imports only the design-system index, sample data and Storybook", (path) => {
    const source = readRepoFile(path);
    const specifiers = [...source.matchAll(/(?:from|import)\s+["']([^"']+)["']/g)].map(
      (match) => match[1],
    );
    expect(specifiers.length).toBeGreaterThan(0);
    for (const specifier of specifiers) {
      expect(specifier, `${path} imports ${specifier}`).toMatch(allowedImport);
    }
  });

  it.each(files)("%s has no CSS import, style or className", (path) => {
    const source = readRepoFile(path);
    expect(source).not.toMatch(/\.css["']/);
    expect(source).not.toMatch(/\bstyle=/);
    expect(source).not.toMatch(/\bclassName=/);
  });
});
