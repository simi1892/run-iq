import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { JudgeControls } from "./JudgeControls";

const meta = {
  title: "Komponenten/JudgeControls",
  component: JudgeControls,
  args: { onCorrect: fn(), onWrong: fn() },
} satisfies Meta<typeof JudgeControls>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Aktiv: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: "Antwort bewerten" });
    const correct = within(group).getByRole("button", { name: "Richtig" });
    const wrong = within(group).getByRole("button", { name: "Falsch" });

    await userEvent.click(correct);
    await expect(args.onCorrect).toHaveBeenCalledTimes(1);
    await expect(args.onWrong).not.toHaveBeenCalled();

    await userEvent.click(wrong);
    await expect(args.onWrong).toHaveBeenCalledTimes(1);

    correct.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onCorrect).toHaveBeenCalledTimes(2);
    wrong.focus();
    await userEvent.keyboard(" ");
    await expect(args.onWrong).toHaveBeenCalledTimes(2);

    const space = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue("--space-4"),
    );
    const a = correct.getBoundingClientRect();
    const b = wrong.getBoundingClientRect();
    const gap = Math.max(b.left - a.right, b.top - a.bottom);
    await expect(gap).toBeGreaterThanOrEqual(space * 16 - 0.5);
  },
};

export const Deaktiviert: Story = {
  args: { disabled: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of ["Richtig", "Falsch"]) {
      const button = canvas.getByRole("button", { name });
      await expect(button).toBeDisabled();
      await userEvent.click(button, { pointerEventsCheck: 0 });
    }
    await expect(args.onCorrect).not.toHaveBeenCalled();
    await expect(args.onWrong).not.toHaveBeenCalled();
  },
};
