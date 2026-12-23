import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ScoreBoard } from "./ScoreBoard";

const meta = {
  title: "Komponenten/ScoreBoard",
  component: ScoreBoard,
  args: {
    players: [
      { name: "Spieler 1", iq: 100 },
      { name: "Spieler 2", iq: 100 },
    ],
  },
} satisfies Meta<typeof ScoreBoard>;

export default meta;
type Story = StoryObj<typeof meta>;

function panel(container: HTMLElement, name: string): HTMLElement {
  const element = within(container).getByText(name).closest<HTMLElement>("[data-player]");
  if (!element) throw new Error(`No panel for ${name}`);
  return element;
}

export const Standard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Spieler 1")).toBeInTheDocument();
    await expect(canvas.getByText("Spieler 2")).toBeInTheDocument();
    await expect(canvas.getAllByText("100")).toHaveLength(2);
    await expect(canvas.queryByText("am Zug")).toBeNull();
    const first = panel(canvasElement, "Spieler 1");
    const second = panel(canvasElement, "Spieler 2");
    await expect(first.offsetTop).toBe(second.offsetTop);
  },
};

export const AktivSpieler1: Story = {
  name: "Aktiv: Spieler 1",
  args: { activePlayer: 0 },
  play: async ({ canvasElement }) => {
    await expect(within(panel(canvasElement, "Spieler 1")).getByText("am Zug")).toBeInTheDocument();
    await expect(within(panel(canvasElement, "Spieler 2")).queryByText("am Zug")).toBeNull();
  },
};

export const AktivSpieler2: Story = {
  name: "Aktiv: Spieler 2",
  args: { activePlayer: 1 },
  play: async ({ canvasElement }) => {
    await expect(within(panel(canvasElement, "Spieler 2")).getByText("am Zug")).toBeInTheDocument();
  },
};

export const PlusVier: Story = {
  name: "Änderung +4",
  args: {
    players: [
      { name: "Spieler 1", iq: 104, lastChange: 4 },
      { name: "Spieler 2", iq: 100 },
    ],
    activePlayer: 0,
  },
  play: async ({ canvasElement }) => {
    await expect(within(panel(canvasElement, "Spieler 1")).getByText("+4")).toBeInTheDocument();
    const live = canvasElement.querySelector('[aria-live="polite"]');
    await expect(live?.textContent).toBe("Spieler 1: plus 4, IQ 104");
  },
};

export const PlusZwei: Story = {
  name: "Änderung +2",
  args: {
    players: [
      { name: "Spieler 1", iq: 100 },
      { name: "Spieler 2", iq: 102, lastChange: 2 },
    ],
  },
  play: async ({ canvasElement }) => {
    await expect(within(panel(canvasElement, "Spieler 2")).getByText("+2")).toBeInTheDocument();
  },
};

export const MinusZwei: Story = {
  name: "Änderung −2",
  args: {
    players: [
      { name: "Spieler 1", iq: 98, lastChange: -2 },
      { name: "Spieler 2", iq: 100 },
    ],
  },
  play: async ({ canvasElement }) => {
    await expect(
      within(panel(canvasElement, "Spieler 1")).getByText("\u22122"),
    ).toBeInTheDocument();
    const live = canvasElement.querySelector('[aria-live="polite"]');
    await expect(live?.textContent).toBe("Spieler 1: minus 2, IQ 98");
  },
};

export const Gleichstand: Story = {
  args: {
    players: [
      { name: "Spieler 1", iq: 112 },
      { name: "Spieler 2", iq: 112 },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText("112")).toHaveLength(2);
    await expect(canvas.queryByText(/gewinnt/)).toBeNull();
  },
};

export const TiefUndHoch: Story = {
  name: "IQ 52 und 196",
  args: {
    players: [
      { name: "Spieler 1", iq: 52 },
      { name: "Spieler 2", iq: 196 },
    ],
  },
};

export const LangeNamen: Story = {
  name: "Lange Namen",
  args: {
    players: [
      { name: "Annemarie Gutknecht", iq: 196 },
      { name: "Maximilian Oberholz", iq: 188 },
    ],
    activePlayer: 1,
  },
  play: async ({ canvasElement }) => {
    const first = panel(canvasElement, "Annemarie Gutknecht");
    const second = panel(canvasElement, "Maximilian Oberholz");
    await expect(first.offsetTop).toBe(second.offsetTop);
  },
};

export const ErgebnisSieg: Story = {
  name: "Ergebnis: Sieg",
  args: {
    players: [
      { name: "Spieler 1", iq: 128 },
      { name: "Spieler 2", iq: 116 },
    ],
    activePlayer: 1,
    result: { kind: "winner", winner: 0 },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Spieler 1 gewinnt")).toBeInTheDocument();
    await expect(canvas.queryByText("am Zug")).toBeNull();
  },
};

export const ErgebnisUnentschieden: Story = {
  name: "Ergebnis: Unentschieden",
  args: {
    players: [
      { name: "Spieler 1", iq: 120 },
      { name: "Spieler 2", iq: 120 },
    ],
    result: { kind: "draw" },
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Unentschieden")).toBeInTheDocument();
  },
};
