import axe from "axe-core";
import { expect } from "vite-plus/test";

const MIN_TAP_TARGET = 44;
const INTERACTIVE = 'button, a[href], input, select, textarea, [role="button"]';

/** Runs axe-core with the WCAG 2.2 AA tags and fails listing every violation. */
export async function expectNoA11yViolations(context: Element = document.body): Promise<void> {
  const results = await axe.run(context, {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
  });
  const report = results.violations.map(
    (violation) =>
      `${violation.id}: ${violation.help} (${violation.nodes.map((node) => node.target.join(" ")).join(", ")})`,
  );
  expect(report, report.join("\n")).toEqual([]);
}

export function expectNoHorizontalOverflow(): void {
  const root = document.documentElement;
  expect(
    root.scrollWidth,
    `content is ${root.scrollWidth}px wide in a ${root.clientWidth}px viewport`,
  ).toBeLessThanOrEqual(root.clientWidth);
}

function isLargeEnough(element: Element): boolean {
  const { width, height } = element.getBoundingClientRect();
  return width + 0.5 >= MIN_TAP_TARGET && height + 0.5 >= MIN_TAP_TARGET;
}

/** Every visible button, input and radio (or its wrapping label) is at least 44 x 44 px. */
export function expectTapTargets(container: Element = document.body): void {
  const tooSmall: string[] = [];
  for (const element of container.querySelectorAll(INTERACTIVE)) {
    let target: Element = element;
    if (element instanceof HTMLInputElement && !isLargeEnough(element)) {
      target = element.closest("label") ?? element;
    }
    const rect = target.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    if (!isLargeEnough(target)) {
      const name = element.getAttribute("aria-label") ?? element.textContent?.trim() ?? "";
      tooSmall.push(
        `${name || element.tagName} (${Math.round(rect.width)}x${Math.round(rect.height)})`,
      );
    }
  }
  expect(tooSmall, "tap targets smaller than 44x44px").toEqual([]);
}

/** Fails if `text` appears anywhere in the rendered page, visible or not. */
export function expectAbsent(text: string): void {
  expect(document.body.innerHTML.includes(text), `"${text}" must not be in the DOM`).toBe(false);
}

/** All layout and accessibility checks for the current screen. */
export async function expectScreenChecks(): Promise<void> {
  await expectNoA11yViolations();
  expectNoHorizontalOverflow();
  expectTapTargets();
}
