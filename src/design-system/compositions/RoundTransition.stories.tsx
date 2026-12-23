import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { PassDeviceScreen } from "../index";

const meta = {
  title: "Bildschirme/Rundenwechsel",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Rundenwechsel: Story = {
  render: () => (
    <PassDeviceScreen playerName="Anna" message="Die Gedächtnisrunde beginnt" onConfirm={fn()} />
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText("Die Gedächtnisrunde beginnt"),
    ).toBeInTheDocument();
  },
};
