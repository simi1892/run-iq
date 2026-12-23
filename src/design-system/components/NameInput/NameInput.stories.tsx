import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { NameInput, type NameInputProps } from "./NameInput";

function Controlled(props: NameInputProps) {
  const [value, setValue] = useState(props.value);
  return (
    <NameInput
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
  title: "Komponenten/NameInput",
  component: NameInput,
  args: { label: "Name Spieler 1", value: "", placeholder: "z. B. Anna", onChange: fn() },
  render: (args) => <Controlled {...args} />,
} satisfies Meta<typeof NameInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Leer: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Name Spieler 1");
    await expect(input).toHaveAttribute("placeholder", "z. B. Anna");
    await expect(input).not.toHaveAttribute("aria-invalid");
    await expect(canvas.getByText("0/20")).toBeInTheDocument();

    await userEvent.type(input, "Anna");
    await expect(input).toHaveValue("Anna");
    await expect(canvas.getByText("4/20")).toBeInTheDocument();
  },
};

export const Ausgefuellt: Story = {
  name: "Ausgefüllt",
  args: { value: "Anna" },
};

export const AmLimit: Story = {
  name: "Am Limit",
  args: { value: "" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Name Spieler 1");
    await userEvent.type(input, "Annemarie Gutknechtxxxxxx");
    await expect(input).toHaveValue("Annemarie Gutknechtx");
    await expect(canvas.getByText("20/20")).toBeInTheDocument();
  },
};

export const Fehler: Story = {
  args: { error: "Bitte gib einen Namen ein" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Name Spieler 1");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    const describedBy = input.getAttribute("aria-describedby") ?? "";
    const message = describedBy
      .split(" ")
      .map((id) => document.getElementById(id))
      .find((element) => element?.textContent?.includes("Bitte gib einen Namen ein"));
    await expect(message).toBeTruthy();
    await expect(message?.querySelector("svg")).not.toBeNull();
  },
};

export const Deaktiviert: Story = {
  args: { value: "Anna", disabled: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText("Name Spieler 1")).toBeDisabled();
  },
};
