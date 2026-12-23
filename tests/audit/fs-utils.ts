import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const repoRoot = fileURLToPath(new URL("../..", import.meta.url));

/** Recursively lists files under `dir` (relative to the repo root), skipping node_modules. */
export function listFiles(
  dir: string,
  predicate: (path: string) => boolean = () => true,
): string[] {
  const start = join(repoRoot, dir);
  const result: string[] = [];
  const walk = (current: string): void => {
    for (const entry of readdirSync(current)) {
      if (entry === "node_modules") continue;
      const full = join(current, entry);
      if (statSync(full).isDirectory()) {
        walk(full);
      } else {
        const rel = relative(repoRoot, full).split(sep).join("/");
        if (predicate(rel)) result.push(rel);
      }
    }
  };
  walk(start);
  return result.sort();
}

export function readRepoFile(path: string): string {
  return readFileSync(join(repoRoot, path), "utf8");
}

export function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}
