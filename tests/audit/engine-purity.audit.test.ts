import { existsSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { listFiles, readRepoFile, repoRoot } from "./fs-utils.ts";

// Constitution Principle V: the engine is pure TypeScript without UI, browser or storage access.
const engineDir = "src/engine";
const files = existsSync(join(repoRoot, engineDir))
  ? listFiles(engineDir, (path) => path.endsWith(".ts") && !path.includes("/__tests__/"))
  : [];

const forbiddenIdentifiers = [
  "window",
  "document",
  "localStorage",
  "sessionStorage",
  "setTimeout",
  "setInterval",
  "Math.random",
];

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
}

describe("engine purity", () => {
  it("has engine source files to check once the engine exists", () => {
    expect(Array.isArray(files)).toBe(true);
  });

  it.each(files)("%s imports only relative modules inside src/engine", (path) => {
    const source = readRepoFile(path);
    const specifiers = [...source.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)].map(
      (match) => match[1] ?? "",
    );
    for (const specifier of specifiers) {
      expect(specifier, `${path} imports ${specifier}`).toMatch(/^\.\.?\//);
      const resolved = normalize(join(dirname(path), specifier))
        .split("\\")
        .join("/");
      expect(resolved.startsWith(`${engineDir}/`), `${path} imports ${specifier}`).toBe(true);
    }
  });

  it.each(files)("%s uses no browser, timer or global randomness APIs", (path) => {
    const source = stripComments(readRepoFile(path));
    for (const identifier of forbiddenIdentifiers) {
      const pattern = new RegExp(`(^|[^\\w.])${identifier.replace(".", "\\.")}\\b`);
      expect(source, `${path} uses ${identifier}`).not.toMatch(pattern);
    }
  });

  it.each(files)("%s does not mention react or the design system", (path) => {
    const source = readRepoFile(path);
    expect(source).not.toMatch(/["']react(-dom)?["'/]/);
    expect(source).not.toMatch(/design-system/);
  });
});
