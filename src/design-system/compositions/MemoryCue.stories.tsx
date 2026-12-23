import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Button, QuizCard, ScoreBoard, Screen, Stack, TurnBanner } from "../index";
import { difficultHistoryCard } from "../sample-data/sampleCards";

const meta = {
  title: "Bildschirme/Gedächtnis – Stichwort",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const card = difficultHistoryCard;

export const GedaechtnisStichwort: Story = {
  name: "Gedächtnis – Stichwort",
  render: () => (
    <Screen>
      <Stack gap="5">
        <TurnBanner playerName="Anna" round="memory" cardNumber={2} />
        <ScoreBoard
          players={[
            { name: "Anna", iq: 112 },
            { name: "Luca", iq: 108 },
          ]}
          activePlayer={0}
        />
        <QuizCard
          view="memory-cue"
          category={card.category}
          difficulty={card.difficulty}
          cue={card.cue}
        />
        <Button variant="secondary" icon="hint" fullWidth onClick={fn()}>
          Hinweis zeigen
        </Button>
      </Stack>
    </Screen>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.innerHTML.includes(card.question)).toBe(false);
    await expect(canvasElement.innerHTML.includes(card.hint)).toBe(false);
  },
};
