import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { Button, DifficultySelector, NameInput, Screen, Stack } from "../index";

const meta = {
  title: "Bildschirme/Spielstart",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Spielstart: Story = {
  render: () => (
    <Screen>
      <Stack gap="6">
        <h1>Run-IQ</h1>
        <Stack gap="4">
          <NameInput label="Name Spieler 1" value="Anna" placeholder="z. B. Anna" onChange={fn()} />
          <NameInput label="Name Spieler 2" value="" placeholder="z. B. Luca" onChange={fn()} />
        </Stack>
        <DifficultySelector value="easy" onChange={fn()} />
        <Button fullWidth onClick={fn()}>
          Spiel starten
        </Button>
      </Stack>
    </Screen>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Run-IQ" })).toBeInTheDocument();
    await expect(canvas.getAllByRole("textbox")).toHaveLength(2);
    await expect(canvas.getByRole("button", { name: "Spiel starten" })).toBeEnabled();
  },
};
