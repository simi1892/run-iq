import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Button } from "../components/Button/Button";
import { Cluster } from "./Cluster";
import { Screen } from "./Screen";
import { Stack, type SpaceToken } from "./Stack";

const meta = {
  title: "Grundlagen/Layout",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const gaps: SpaceToken[] = ["1", "2", "3", "4", "5", "6", "8"];

function rem(token: string): number {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(token)) * 16;
}

export const BildschirmMitInhalt: Story = {
  name: "Screen mit Inhalt",
  render: () => (
    <Screen>
      <Stack gap="4">
        <h1>Run-IQ</h1>
        <p>Das Spiel folgt bald.</p>
      </Stack>
    </Screen>
  ),
  play: async ({ canvasElement }) => {
    const heading = within(canvasElement).getByRole("heading", { name: "Run-IQ" });
    const screen = heading.closest("[data-layout='screen']");
    if (!(screen instanceof HTMLElement)) throw new Error("Screen missing");
    await expect(getComputedStyle(screen).backgroundColor).toBe(
      getComputedStyle(document.body).backgroundColor,
    );
    const inner = screen.firstElementChild;
    if (!(inner instanceof HTMLElement)) throw new Error("Screen content missing");
    await expect(inner.getBoundingClientRect().width).toBeLessThanOrEqual(
      rem("--layout-max-width") + 0.5,
    );
  },
};

export const StackAbstaende: Story = {
  name: "Stack mit Abständen 1–8",
  render: () => (
    <Screen>
      <Stack gap="6">
        {gaps.map((gap) => (
          <Stack key={gap} gap={gap}>
            <strong>Abstand {gap}</strong>
            <span>Zeile A</span>
            <span>Zeile B</span>
          </Stack>
        ))}
      </Stack>
    </Screen>
  ),
  play: async ({ canvasElement }) => {
    for (const gap of gaps) {
      const title = within(canvasElement).getByText(`Abstand ${gap}`);
      const stack = title.parentElement;
      if (!stack) throw new Error("Stack missing");
      await expect(parseFloat(getComputedStyle(stack).rowGap)).toBeCloseTo(
        rem(`--space-${gap}`),
        1,
      );
    }
  },
};

export const ClusterUmbruch: Story = {
  name: "Cluster mit Umbruch",
  render: () => (
    <Screen>
      <Cluster gap="3">
        <Button variant="secondary" icon="hint">
          Hinweis zeigen
        </Button>
        <Button>Lösung zeigen</Button>
        <Button variant="secondary">Abbrechen</Button>
      </Cluster>
    </Screen>
  ),
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole("button");
    const cluster = buttons[0]?.parentElement;
    if (!cluster) throw new Error("Cluster missing");
    await expect(getComputedStyle(cluster).flexWrap).toBe("wrap");
    for (const button of buttons) {
      await expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
    }
  },
};
