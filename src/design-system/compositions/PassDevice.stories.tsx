import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { PassDeviceScreen } from "../index";

const meta = {
  title: "Bildschirme/Gerät weitergeben",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const GeraetWeitergeben: Story = {
  name: "Gerät weitergeben",
  render: () => <PassDeviceScreen playerName="Luca" onConfirm={fn()} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Ich bin Luca – los geht's" }),
    ).toBeInTheDocument();
    await expect(canvasElement.querySelector("article")).toBeNull();
  },
};
