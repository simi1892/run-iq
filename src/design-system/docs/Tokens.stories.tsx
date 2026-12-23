import type { Meta, StoryObj } from "@storybook/react-vite";
import { ContrastTable } from "./ContrastTable";
import { TokenTable } from "./TokenTable";

const meta = {
  title: "Grundlagen/Tokens",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Farben: Story = { render: () => <TokenTable group="Farbe" /> };
export const Typografie: Story = { render: () => <TokenTable group="Typografie" /> };
export const RahmenUndEcken: Story = {
  name: "Rahmen und Ecken",
  render: () => <TokenTable group="Rahmen und Ecken" />,
};
export const Schatten: Story = { render: () => <TokenTable group="Schatten" /> };
export const AbstandUndGroesse: Story = {
  name: "Abstand und Grösse",
  render: () => <TokenTable group="Abstand und Grösse" />,
};
export const Bewegung: Story = { render: () => <TokenTable group="Bewegung" /> };
export const Kontrast: Story = { render: () => <ContrastTable /> };
