import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { AnswerOption } from "./AnswerOption";

const meta = {
  title: "Komponenten/AnswerOption",
  component: AnswerOption,
  args: { letter: "A", text: "Rhein" },
} satisfies Meta<typeof AnswerOption>;

export default meta;
type Story = StoryObj<typeof meta>;

const interactiveRoles = ["button", "radio", "checkbox", "link", "option"];

export const Neutral: Story = {
  args: { state: "neutral" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("A")).toBeInTheDocument();
    await expect(canvas.getByText("Rhein")).toBeInTheDocument();
    await expect(canvas.queryByText("Richtig")).toBeNull();
    for (const role of interactiveRoles) {
      await expect(canvas.queryAllByRole(role)).toHaveLength(0);
    }
  },
};

export const Correct: Story = {
  args: { state: "correct" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Richtig")).toBeInTheDocument();
    await expect(canvasElement.querySelector("svg")).not.toBeNull();
  },
};

export const NotCorrect: Story = {
  args: { letter: "B", text: "Rhone", state: "not-correct" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Rhone")).toBeVisible();
    await expect(canvas.queryByText("Richtig")).toBeNull();
  },
};

export const LongText: Story = {
  args: {
    letter: "C",
    text: "Ovomaltine, benannt nach dem lateinischen Wort ovum und dem englischen Wort malt",
  },
};
