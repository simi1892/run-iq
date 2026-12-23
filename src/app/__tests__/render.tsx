import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach } from "vite-plus/test";
import "../../design-system/global.css";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
document.documentElement.lang = "de-CH";

interface Mounted {
  root: Root;
  container: HTMLElement;
}

const mounted = new Set<Mounted>();

export interface RenderResult {
  container: HTMLElement;
  rerender: (ui: ReactNode) => void;
  unmount: () => void;
}

/** Minimal render helper: mounts `ui` into a fresh container inside React's `act`. */
export function render(ui: ReactNode): RenderResult {
  const container = document.createElement("div");
  document.body.append(container);
  const entry: Mounted = { root: createRoot(container), container };
  mounted.add(entry);
  act(() => entry.root.render(ui));

  const unmount = () => {
    if (!mounted.has(entry)) return;
    act(() => entry.root.unmount());
    container.remove();
    mounted.delete(entry);
  };

  return {
    container,
    rerender: (next) => act(() => entry.root.render(next)),
    unmount,
  };
}

/** Runs a user interaction and flushes React updates. */
export async function interact(callback: () => unknown): Promise<void> {
  await act(async () => {
    await callback();
  });
}

afterEach(() => {
  for (const entry of mounted) {
    act(() => entry.root.unmount());
    entry.container.remove();
  }
  mounted.clear();
});
