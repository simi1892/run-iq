import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { Button, QuizCard, ScoreBoard, Screen, Stack, TurnBanner } from "../index";
import { difficultCard } from "../sample-data/sampleCards";

const meta = {
  title: "Bildschirme/Quizfrage mit Antworten",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const QuizfrageMitAntworten: Story = {
  name: "Quizfrage mit Antworten",
  render: () => (
    <Screen>
      <Stack gap="5">
        <TurnBanner playerName="Luca" round="quiz" cardNumber={4} />
        <ScoreBoard
          players={[
            { name: "Anna", iq: 104 },
            { name: "Luca", iq: 100 },
          ]}
          activePlayer={1}
        />
        <QuizCard
          view="question-options"
          category={difficultCard.category}
          difficulty={difficultCard.difficulty}
          question={difficultCard.question}
          options={difficultCard.options}
        />
        <Button fullWidth onClick={fn()}>
          Lösung zeigen
        </Button>
      </Stack>
    </Screen>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const option of difficultCard.options) {
      await expect(canvas.getByText(option)).toBeInTheDocument();
    }
    await expect(canvas.queryByText("Richtig")).toBeNull();
  },
};
