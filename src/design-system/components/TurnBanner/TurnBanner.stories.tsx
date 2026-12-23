import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { TurnBanner } from "./TurnBanner";

const meta = {
  title: "Komponenten/TurnBanner",
  component: TurnBanner,
  args: { playerName: "Spieler 1", round: "quiz", cardNumber: 3 },
} satisfies Meta<typeof TurnBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Quizrunde: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Spieler 1 ist am Zug")).toBeInTheDocument();
    await expect(canvas.getByText("Quizrunde")).toBeInTheDocument();
    await expect(canvas.getByText("Karte 3 von 12")).toBeInTheDocument();
  },
};

export const Gedaechtnisrunde: Story = {
  name: "Gedächtnisrunde",
  args: { playerName: "Spieler 2", round: "memory", cardNumber: 7 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Spieler 2 ist am Zug")).toBeInTheDocument();
    await expect(canvas.getByText("Gedächtnisrunde")).toBeInTheDocument();
    await expect(canvas.getByText("Karte 7 von 12")).toBeInTheDocument();
  },
};

export const ErsteKarte: Story = {
  name: "Erste Karte",
  args: { cardNumber: 1 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Karte 1 von 12")).toBeInTheDocument();
  },
};

export const LetzteKarte: Story = {
  name: "Letzte Karte",
  args: { cardNumber: 12, round: "memory" },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Karte 12 von 12")).toBeInTheDocument();
  },
};

export const LangerName: Story = {
  name: "Langer Name",
  args: { playerName: "Annemarie Gutknecht" },
};
