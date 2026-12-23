import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { Dialog, QuizCard, ScoreBoard, Screen, Stack, TurnBanner } from "../index";
import { easyCard } from "../sample-data/sampleCards";

const meta = {
  title: "Bildschirme/Spiel beenden",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const SpielBeenden: Story = {
  name: "Spiel beenden",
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
      </Stack>
      <Dialog
        open
        title="Spiel wirklich beenden?"
        primaryAction={{ label: "Beenden", onClick: fn() }}
        secondaryAction={{ label: "Abbrechen", onClick: fn() }}
        onDismiss={fn()}
      >
        <p>Der aktuelle Spielstand geht verloren.</p>
      </Dialog>
    </Screen>
  ),
  play: async ({ canvasElement }) => {
    const dialog = within(canvasElement).getByRole("dialog", { name: "Spiel wirklich beenden?" });
    await expect(within(dialog).getByRole("button", { name: "Beenden" })).toBeInTheDocument();
    await expect(within(dialog).getByRole("button", { name: "Abbrechen" })).toBeInTheDocument();
  },
};
