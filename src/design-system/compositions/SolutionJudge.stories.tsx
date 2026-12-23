import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { JudgeControls, QuizCard, ScoreBoard, Screen, Stack, TurnBanner } from "../index";
import { easyCard } from "../sample-data/sampleCards";

const meta = {
  title: "Bildschirme/Lösung bewerten",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const LoesungBewerten: Story = {
  name: "Lösung bewerten",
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
          view="solution"
          category={easyCard.category}
          difficulty={easyCard.difficulty}
          question={easyCard.question}
          options={easyCard.options}
          correctIndex={easyCard.correctIndex}
          {...(easyCard.funFact ? { funFact: easyCard.funFact } : {})}
        />
        <JudgeControls onCorrect={fn()} onWrong={fn()} />
      </Stack>
    </Screen>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("group", { name: "Antwort bewerten" })).toBeInTheDocument();
    await expect(canvas.getByText("Wusstest du?")).toBeInTheDocument();
  },
};
