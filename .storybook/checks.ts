/**
 * Layout checks run after every story (in the Storybook UI and in `vp test`):
 * no horizontal overflow and tap targets of at least 44 x 44 CSS px (FR-004, FR-005).
 */

const MIN_TAP_TARGET = 44;
const INTERACTIVE =
  'button, a[href], input, select, textarea, [role="button"], [role="radio"], [role="checkbox"]';

function isRendered(element: Element): boolean {
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden";
}

function isLargeEnough(element: Element): boolean {
  const { width, height } = element.getBoundingClientRect();
  return width + 0.5 >= MIN_TAP_TARGET && height + 0.5 >= MIN_TAP_TARGET;
}

/** The element a user actually taps: the wrapping label for visually hidden inputs. */
function tapTarget(element: Element): Element {
  if (element instanceof HTMLInputElement && !isLargeEnough(element)) {
    const label = element.closest("label");
    if (label) return label;
  }
  return element;
}

export function expectNoHorizontalOverflow(): void {
  const root = document.documentElement;
  if (root.scrollWidth > root.clientWidth) {
    throw new Error(
      `Horizontal overflow: content is ${root.scrollWidth}px wide in a ${root.clientWidth}px viewport`,
    );
  }
}

export function expectTapTargets(container: Element): void {
  const tooSmall: string[] = [];
  for (const element of container.querySelectorAll(INTERACTIVE)) {
    const target = tapTarget(element);
    if (!isRendered(target)) continue;
    if (element instanceof HTMLElement && element.closest("[inert], [aria-hidden='true']"))
      continue;
    if (!isLargeEnough(target)) {
      const { width, height } = target.getBoundingClientRect();
      const name =
        element.getAttribute("aria-label") ?? element.textContent?.trim() ?? element.tagName;
      tooSmall.push(`${name || element.tagName} (${Math.round(width)}x${Math.round(height)})`);
    }
  }
  if (tooSmall.length > 0) {
    throw new Error(`Tap targets smaller than 44x44px: ${tooSmall.join(", ")}`);
  }
}
