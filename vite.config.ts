import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig, lazyPlugins } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";

/**
 * Storybook resizes the page to the story's viewport global before each story, so the size is
 * selected by name from the viewports defined in .storybook/preview.tsx.
 */
const storybookProject = (
  name: string,
  viewportName: string,
  viewport: { width: number; height: number },
) => ({
  extends: true as const,
  plugins: [
    storybookTest({
      configDir: ".storybook",
      storybookScript: "vp run storybook",
      initialGlobals: { viewport: { value: viewportName, isRotated: false } },
    }),
  ],
  test: {
    name,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      viewport,
      instances: [{ browser: "chromium" as const }],
    },
  },
});

/** Browser tests for app screens (outside Storybook, which is reserved for the design system). */
const appProject = (name: string, viewport: { width: number; height: number }) => ({
  extends: true as const,
  test: {
    name,
    include: ["src/app/**/*.browser.test.tsx"],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      viewport,
      instances: [{ browser: "chromium" as const }],
    },
  },
});

export default defineConfig({
  fmt: {
    ignorePatterns: [".specify/**", ".opencode/**", "specs/**"],
  },
  lint: {
    plugins: ["react", "typescript", "oxc"],
    rules: {
      "react/rules-of-hooks": "error",
      "react/only-export-components": ["warn", { allowConstantExport: true }],
      "vite-plus/prefer-vite-plus-imports": "error",
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["storybook", "storybook/*", "@storybook/*"],
              message: "Storybook is development-only: import it only in stories or .storybook/.",
            },
          ],
        },
      ],
    },
    overrides: [
      {
        files: ["**/*.stories.tsx", ".storybook/**"],
        rules: { "no-restricted-imports": "off" },
      },
    ],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
  },
  plugins: lazyPlugins(() => [react()]),
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["src/**/*.test.ts", "tests/**/*.test.ts"],
        },
      },
      appProject("app-mobile", { width: 320, height: 568 }),
      appProject("app-desktop", { width: 1440, height: 900 }),
      storybookProject("storybook-mobile", "phoneSmall", { width: 320, height: 568 }),
      storybookProject("storybook-desktop", "desktop", { width: 1440, height: 900 }),
    ],
  },
});
