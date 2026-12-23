import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Icon, type IconName } from "./Icon";

const names: IconName[] = ["check", "cross", "hint", "arrow-right", "info", "alert"];

const meta = {
  title: "Grundlagen/Symbole",
  component: Icon,
  args: { name: "check" },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Dekorativ: Story = {
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector("svg");
    await expect(svg).toHaveAttribute("aria-hidden", "true");
  },
};

export const MitBeschriftung: Story = {
  args: { name: "alert", label: "Fehler" },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("img", { name: "Fehler" })).toBeInTheDocument();
  },
};

export const Alle: Story = {
  render: () => (
    <ul
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "var(--space-4)",
        listStyle: "none",
        padding: 0,
      }}
    >
      {names.map((name) => (
        <li key={name} style={{ display: "grid", justifyItems: "center", gap: "var(--space-1)" }}>
          <Icon name={name} label={name} />
          <code>{name}</code>
        </li>
      ))}
    </ul>
  ),
};
