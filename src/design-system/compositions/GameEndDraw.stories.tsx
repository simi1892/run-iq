import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { Button, ScoreBoard, Screen, Stack } from "../index";

const meta = {
  title: "Bildschirme/Spielende – Unentschieden",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const SpielendeUnentschieden: Story = {
  name: "Spielende – Unentschieden",
  render: () => (
    <Screen>
      <Stack gap="6">
        <h1>Spielende</h1>
        <ScoreBoard
          players={[
            { name: "Anna", iq: 120 },
            { name: "Luca", iq: 120 },
          ]}
          result={{ kind: "draw" }}
        />
        <Button fullWidth onClick={fn()}>
          Neues Spiel
        </Button>
      </Stack>
    </Screen>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Unentschieden")).toBeInTheDocument();
  },
};
