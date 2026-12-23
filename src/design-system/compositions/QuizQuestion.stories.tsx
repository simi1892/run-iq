import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { Button, Cluster, QuizCard, ScoreBoard, Screen, Stack, TurnBanner } from "../index";
import { easyCard } from "../sample-data/sampleCards";

const meta = {
  title: "Bildschirme/Quizfrage",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Quizfrage: Story = {
  render: () => (
    <Screen>
      <Stack gap="5">
        <TurnBanner playerName="Anna" round="quiz" cardNumber={3} />
        <ScoreBoard
          players={[
            { name: "Anna", iq: 104 },
            { name: "Luca", iq: 100 },
          ]}
          activePlayer={0}
        />
        <QuizCard
          view="question"
          category={easyCard.category}
          difficulty={easyCard.difficulty}
          question={easyCard.question}
        />
        <Cluster gap="3">
          <Button variant="secondary" icon="hint" onClick={fn()}>
            Antworten zeigen
          </Button>
          <Button onClick={fn()}>Lösung zeigen</Button>
        </Cluster>
      </Stack>
    </Screen>
  ),
  play: async ({ canvasElement }) => {
    for (const option of easyCard.options) {
      await expect(canvasElement.innerHTML.includes(option)).toBe(false);
    }
    await expect(within(canvasElement).getByText("Anna ist am Zug")).toBeInTheDocument();
  },
};
