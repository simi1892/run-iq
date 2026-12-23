import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import type { Difficulty } from "../QuizCard/QuizCard";
import { DifficultySelector, type DifficultySelectorProps } from "./DifficultySelector";

function Controlled(props: DifficultySelectorProps) {
  const [value, setValue] = useState<Difficulty | null>(props.value);
  return (
    <DifficultySelector
      {...props}
      value={value}
      onChange={(next) => {
        setValue(next);
        props.onChange(next);
      }}
    />
  );
}

const meta = {
  title: "Komponenten/DifficultySelector",
  component: DifficultySelector,
  args: { value: null, onChange: fn() },
  render: (args) => <Controlled {...args} />,
} satisfies Meta<typeof DifficultySelector>;

export default meta;
type Story = StoryObj<typeof meta>;

export const KeineAuswahl: Story = {
  name: "Keine Auswahl",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("group", { name: "Schwierigkeit wählen" })).toBeInTheDocument();
    const radios = canvas.getAllByRole("radio");
    await expect(radios).toHaveLength(2);
    await expect(canvas.getByRole("radio", { name: "Einfach" })).not.toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Schwierig" })).not.toBeChecked();
    await expect(canvasElement.querySelector("svg")).toBeNull();
  },
};

export const Einfach: Story = {
  args: { value: "easy" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const easy = canvas.getByRole("radio", { name: "Einfach" });
    await expect(easy).toBeChecked();
    await expect(easy.closest("label")?.querySelector("svg")).not.toBeNull();

    easy.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(args.onChange).toHaveBeenLastCalledWith("difficult");
    const difficult = canvas.getByRole("radio", { name: "Schwierig" });
    await expect(difficult).toBeChecked();
    await expect(difficult.closest("label")?.querySelector("svg")).not.toBeNull();
    await expect(easy.closest("label")?.querySelector("svg")).toBeNull();

    await userEvent.keyboard("{ArrowDown}");
    await expect(args.onChange).toHaveBeenLastCalledWith("easy");
    await expect(easy).toBeChecked();
  },
};

export const Schwierig: Story = {
  args: { value: "difficult" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Schwierig" })).toBeChecked();
    await userEvent.click(canvas.getByText("Einfach"));
    await expect(args.onChange).toHaveBeenLastCalledWith("easy");
  },
};
