import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

const components = [
  ["Button", "Hauptaktionen mit Eindrück-Effekt: primär, sekundär, richtig, falsch"],
  ["QuizCard", "Die Karte in fünf Ansichten; jede Ansicht erhält nur, was sie zeigen darf"],
  ["AnswerOption", "Antwort A, B oder C – nur Anzeige, nie auswählbar"],
  ["ScoreBoard", "IQ beider Spieler, wer am Zug ist, Änderungen und Ergebnis"],
  ["TurnBanner", "Wer am Zug ist, welche Runde, welche Karte"],
  ["JudgeControls", "Die zwei grossen Knöpfe Richtig und Falsch"],
  ["PassDeviceScreen", "Gerät weitergeben – ohne Karteninhalt"],
  ["DifficultySelector", "Einfach oder Schwierig wählen"],
  ["Dialog", "Bestätigen, zum Beispiel vor dem Beenden"],
  ["NameInput", "Spielernamen eingeben, höchstens 20 Zeichen"],
] as const;

const rules = [
  "Bildschirme bestehen nur aus Komponenten, Layout-Helfern (Screen, Stack, Cluster) und Text.",
  "Alle Werte kommen aus den Tokens; keine eigenen Farben, Grössen, Unschärfen oder Verläufe.",
  "Komponenten werden nur über src/design-system/index.ts importiert.",
  "Jede geteilte Komponente hat Stories für alle Zustände, mit Play-Funktionen.",
  "Alle Texte sind Deutsch (Schweiz) mit Schweizer Schreibweise (ss statt Eszett).",
  "Tippziele sind mindestens 44 × 44 px; nichts scrollt seitlich ab 320 px Breite.",
] as const;

function Introduction() {
  return (
    <article>
      <h1>Run-IQ Design-System</h1>
      <p>Neobrutalistisch: dicke schwarze Rahmen, harte Schatten, flache Farben.</p>
      <h2>Komponenten</h2>
      <dl>
        {components.map(([name, usage]) => (
          <div key={name}>
            <dt>
              <code>{name}</code>
            </dt>
            <dd>{usage}</dd>
          </div>
        ))}
      </dl>
      <h2>Regeln für Bildschirme</h2>
      <ul>
        {rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </article>
  );
}

const meta = {
  title: "Grundlagen/Einführung",
  component: Introduction,
} satisfies Meta<typeof Introduction>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Einfuehrung: Story = {
  name: "Einführung",
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole("term")).toHaveLength(10);
  },
};
