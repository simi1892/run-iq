import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
  cueNotFoundCard,
  cueTwiceCard,
  difficultCard,
  easyCard,
  easyCardWithoutFunFact,
  longCard,
  type SampleCard,
} from "../../sample-data/sampleCards";
import { QuizCard, type QuizCardProps } from "./QuizCard";

const meta = {
  title: "Komponenten/QuizCard",
  component: QuizCard,
} satisfies Meta<typeof QuizCard>;

export default meta;
type Story = StoryObj<typeof QuizCard>;

const base = (card: SampleCard) => ({ category: card.category, difficulty: card.difficulty });

const markings = (card: SampleCard) => ({ cue: card.cue, hint: card.hint });

const questionView = (card: SampleCard, withMarkings = false): QuizCardProps => ({
  ...base(card),
  view: "question",
  question: card.question,
  ...(withMarkings ? { markings: markings(card) } : {}),
});

const optionsView = (card: SampleCard): QuizCardProps => ({
  ...base(card),
  view: "question-options",
  question: card.question,
  options: card.options,
});

const solutionView = (card: SampleCard, withMarkings = false): QuizCardProps => ({
  ...base(card),
  view: "solution",
  question: card.question,
  ...(withMarkings ? { markings: markings(card) } : {}),
  options: card.options,
  correctIndex: card.correctIndex,
  ...(card.funFact ? { funFact: card.funFact } : {}),
});

const memoryCueView = (card: SampleCard): QuizCardProps => ({
  ...base(card),
  view: "memory-cue",
  cue: card.cue,
});

const memoryHintView = (card: SampleCard): QuizCardProps => ({
  ...base(card),
  view: "memory-hint",
  cue: card.cue,
  hint: card.hint,
});

/** Fails if any of the given texts is present anywhere in the rendered HTML. */
async function expectAbsent(container: HTMLElement, texts: readonly string[]) {
  for (const text of texts) {
    await expect(container.innerHTML.includes(text), `"${text}" must not be rendered`).toBe(false);
  }
}

async function expectFace(container: HTMLElement, card: SampleCard) {
  const canvas = within(container);
  await expect(canvas.getByText(card.category)).toBeInTheDocument();
  await expect(
    canvas.getByText(card.difficulty === "easy" ? "Einfach" : "Schwierig"),
  ).toBeInTheDocument();
}

export const FrageEinfach: Story = {
  name: "Frage (einfach)",
  args: questionView(easyCard),
  play: async ({ canvasElement }) => {
    await expectFace(canvasElement, easyCard);
    await expect(within(canvasElement).getByText(easyCard.question)).toBeInTheDocument();
    await expectAbsent(canvasElement, [...easyCard.options, easyCard.funFact ?? "", "Richtig"]);
  },
};

export const FrageSchwierig: Story = {
  name: "Frage (schwierig)",
  args: questionView(difficultCard),
  play: async ({ canvasElement }) => {
    await expectFace(canvasElement, difficultCard);
    await expectAbsent(canvasElement, [
      ...difficultCard.options,
      difficultCard.funFact ?? "",
      "Wusstest du?",
    ]);
  },
};

export const FrageMitMarkierungen: Story = {
  name: "Frage mit Markierungen",
  args: questionView(easyCard, true),
  play: async ({ canvasElement }) => {
    const cue = canvasElement.querySelector('[data-mark="cue"]');
    const hint = canvasElement.querySelector('[data-mark="hint"]');
    await expect(cue?.textContent).toBe(`Stichwort: ${easyCard.cue}`);
    await expect(hint?.textContent).toBe(`Hinweis: ${easyCard.hint}`);
    if (!(cue instanceof HTMLElement) || !(hint instanceof HTMLElement)) {
      throw new Error("Markings missing");
    }
    await expect(getComputedStyle(cue).textDecorationStyle).toBe("solid");
    await expect(getComputedStyle(hint).textDecorationStyle).toBe("double");
  },
};

export const FrageMitAntwortenEinfach: Story = {
  name: "Frage mit Antworten (einfach)",
  args: optionsView(easyCard),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const option of easyCard.options) {
      await expect(canvas.getByText(option)).toBeInTheDocument();
    }
    await expect(canvas.getByText("A")).toBeInTheDocument();
    await expect(canvas.getByText("C")).toBeInTheDocument();
    await expectAbsent(canvasElement, ["Richtig", easyCard.funFact ?? ""]);
  },
};

export const FrageMitAntwortenSchwierig: Story = {
  name: "Frage mit Antworten (schwierig)",
  args: optionsView(difficultCard),
};

export const LoesungEinfach: Story = {
  name: "Lösung (einfach)",
  args: solutionView(easyCard),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const correct = canvas.getByText(easyCard.options[easyCard.correctIndex]);
    await expect(correct.closest("[data-state]")).toHaveAttribute("data-state", "correct");
    await expect(canvas.getAllByText("Richtig")).toHaveLength(1);
    await expect(canvas.getByText("Wusstest du?")).toBeInTheDocument();
    await expect(canvas.getByText(easyCard.funFact ?? "")).toBeInTheDocument();
  },
};

export const LoesungSchwierig: Story = {
  name: "Lösung (schwierig)",
  args: solutionView(difficultCard),
};

export const LoesungOhneFunFact: Story = {
  name: "Lösung ohne Fun Fact",
  args: solutionView(easyCardWithoutFunFact),
  play: async ({ canvasElement }) => {
    await expectAbsent(canvasElement, ["Wusstest du?"]);
  },
};

export const GedaechtnisStichwortEinfach: Story = {
  name: "Gedächtnis – Stichwort (einfach)",
  args: memoryCueView(easyCard),
  play: async ({ canvasElement }) => {
    await expectFace(canvasElement, easyCard);
    const cue = canvasElement.querySelector('[data-mark="cue"]');
    await expect(cue?.textContent).toBe(`Stichwort: ${easyCard.cue}`);
    await expectAbsent(canvasElement, [
      easyCard.question,
      easyCard.hint,
      ...easyCard.options,
      easyCard.funFact ?? "",
    ]);
  },
};

export const GedaechtnisStichwortSchwierig: Story = {
  name: "Gedächtnis – Stichwort (schwierig)",
  args: memoryCueView(difficultCard),
  play: async ({ canvasElement }) => {
    await expectAbsent(canvasElement, [difficultCard.question, difficultCard.hint]);
  },
};

export const GedaechtnisHinweisEinfach: Story = {
  name: "Gedächtnis – Hinweis (einfach)",
  args: memoryHintView(easyCard),
  play: async ({ canvasElement }) => {
    const hint = canvasElement.querySelector('[data-mark="hint"]');
    await expect(hint?.textContent).toBe(`Hinweis: ${easyCard.hint}`);
    await expectAbsent(canvasElement, [easyCard.question, ...easyCard.options]);
  },
};

export const GedaechtnisHinweisSchwierig: Story = {
  name: "Gedächtnis – Hinweis (schwierig)",
  args: memoryHintView(difficultCard),
};

export const LangerInhalt: Story = {
  name: "Langer Inhalt",
  args: solutionView(longCard, true),
};

export const StichwortZweimal: Story = {
  name: "Stichwort kommt zweimal vor",
  args: questionView(cueTwiceCard, true),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[data-mark="cue"]')).toHaveLength(1);
  },
};

export const StichwortNichtGefunden: Story = {
  name: "Stichwort nicht gefunden",
  args: questionView(cueNotFoundCard, true),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText(/Wie viele Spielerinnen/)).toBeInTheDocument();
    await expect(canvasElement.querySelector('[data-mark="cue"]')).toBeNull();
  },
};
