import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "./Button";

const meta = {
  title: "Komponenten/Button",
  component: Button,
  args: { children: "Lösung zeigen", onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { variant: "primary" },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Lösung zeigen" });

    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);

    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(2);

    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledTimes(3);
  },
};

export const Pressed: Story = {
  args: { variant: "primary", children: "Weiter" },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Weiter" });
    const offset = getComputedStyle(document.documentElement)
      .getPropertyValue("--shadow-offset")
      .trim();

    await fireEvent.pointerDown(button);
    await waitFor(async () => {
      const style = getComputedStyle(button);
      await expect(style.boxShadow).toMatch(/0px 0px 0px 0px/);
      await expect(style.transform).toBe(
        `matrix(1, 0, 0, 1, ${parseFloat(offset)}, ${parseFloat(offset)})`,
      );
    });
    await fireEvent.pointerUp(button);
    await waitFor(async () => {
      await expect(button).not.toHaveAttribute("data-pressed");
      await expect(getComputedStyle(button).boxShadow).not.toMatch(/0px 0px 0px 0px/);
    });
  },
};

export const Focus: Story = {
  args: { variant: "secondary", children: "Hinweis zeigen" },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Hinweis zeigen" });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    const strong = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue("--border-width-strong"),
    );
    await expect(parseFloat(getComputedStyle(button).outlineWidth)).toBeGreaterThanOrEqual(strong);
  },
};

export const Secondary: Story = { args: { variant: "secondary", children: "Hinweis zeigen" } };

export const Positive: Story = {
  args: { variant: "positive", icon: "check", children: "Richtig" },
};

export const Negative: Story = { args: { variant: "negative", icon: "cross", children: "Falsch" } };

export const WithIcon: Story = {
  args: { variant: "secondary", icon: "hint", children: "Hinweis zeigen" },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Hinweis zeigen" });
    await expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  },
};

export const FullWidth: Story = {
  args: { fullWidth: true, children: "Spiel starten" },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Spiel starten" });
    const parent = button.parentElement;
    if (!parent) throw new Error("Button has no parent");
    await expect(button.getBoundingClientRect().width).toBeCloseTo(
      parent.getBoundingClientRect().width,
      0,
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true, children: "Das Spiel folgt bald" },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Das Spiel folgt bald" });
    await expect(button).toBeDisabled();
    await userEvent.click(button, { pointerEventsCheck: 0 });
    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const LongLabel: Story = {
  args: {
    fullWidth: true,
    children: "Ich bin Spieler 2 und lese die nächste Frage laut vor – los geht's",
  },
};
