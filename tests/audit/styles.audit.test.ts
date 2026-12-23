import { describe, expect, it } from "vite-plus/test";
import { listFiles, readRepoFile, stripCssComments } from "./fs-utils.ts";

const TOKENS_PATH = "src/design-system/tokens/tokens.css";

describe("styles use tokens only", () => {
  const cssFiles = listFiles("src", (path) => path.endsWith(".css") && path !== TOKENS_PATH);

  if (cssFiles.length === 0) {
    it("has no component CSS yet", () => {});
  }

  it.each(cssFiles)("%s has no literal colors or lengths", (path) => {
    const css = stripCssComments(readRepoFile(path))
      // url(...) and unicode-range values are not design values.
      .replace(/url\([^)]*\)/g, "")
      .replace(/unicode-range\s*:[^;]*;/g, "");
    const colors = css.match(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/g) ?? [];
    const lengths = css.match(/(?<![\w-])\d*\.?\d+(px|rem|em)\b/g) ?? [];
    expect({ colors, lengths }).toEqual({ colors: [], lengths: [] });
  });
});

describe("no gradients, blur or glass effects", () => {
  const files = listFiles("src", (path) => /\.(css|ts|tsx)$/.test(path));
  const forbidden =
    /linear-gradient|radial-gradient|conic-gradient|backdrop-filter|filter\s*:\s*blur/;

  it.each(files)("%s", (path) => {
    expect(readRepoFile(path)).not.toMatch(forbidden);
  });
});
