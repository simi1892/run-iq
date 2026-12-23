import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { Button, ScoreBoard, Screen, Stack } from "../index";

const meta = {
  title: "Bildschirme/Spielende – Sieg",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const SpielendeSieg: Story = {
  name: "Spielende – Sieg",
  render: () => (
    <Screen>
      <Stack gap="6">
        <h1>Spielende</h1>
        <ScoreBoard
          players={[
            { name: "Anna", iq: 128 },
            { name: "Luca", iq: 116 },
          ]}
          result={{ kind: "winner", winner: 0 }}
        />
        <Button fullWidth onClick={fn()}>
          Neues Spiel
        </Button>
      </Stack>
    </Screen>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Anna gewinnt")).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Neues Spiel" })).toBeInTheDocument();
  },
};
