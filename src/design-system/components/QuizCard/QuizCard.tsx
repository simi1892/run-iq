import {
  AnswerOption,
  type AnswerOptionState,
  type OptionLetter,
} from "../AnswerOption/AnswerOption";
import styles from "./QuizCard.module.css";
import { segmentQuestion, type Markings } from "./segmentQuestion";

export type Difficulty = "easy" | "difficult";
export type CardOptions = readonly [string, string, string];

interface CardBase {
  category: string;
  difficulty: Difficulty;
}

/**
 * Each view receives only the data it may show, so withheld content can never be rendered
 * (constitution Principle II).
 */
export type QuizCardProps = CardBase &
  (
    | { view: "question"; question: string; markings?: Markings }
    | { view: "question-options"; question: string; markings?: Markings; options: CardOptions }
    | {
        view: "solution";
        question: string;
        markings?: Markings;
        options: CardOptions;
        correctIndex: 0 | 1 | 2;
        funFact?: string;
      }
    | { view: "memory-cue"; cue: string }
    | { view: "memory-hint"; cue: string; hint: string }
  );

const letters: readonly OptionLetter[] = ["A", "B", "C"];

const difficultyLabel: Record<Difficulty, string> = {
  easy: "Einfach",
  difficult: "Schwierig",
};

function Mark({ kind, children }: { kind: "cue" | "hint"; children: string }) {
  return (
    <span className={kind === "cue" ? styles.cue : styles.hint} data-mark={kind}>
      <span className="visually-hidden">{kind === "cue" ? "Stichwort: " : "Hinweis: "}</span>
      {children}
    </span>
  );
}

function Question({ question, markings }: { question: string; markings?: Markings | undefined }) {
  return (
    <p className={styles.question}>
      {segmentQuestion(question, markings).map((segment, index) =>
        segment.mark ? (
          <Mark key={index} kind={segment.mark}>
            {segment.text}
          </Mark>
        ) : (
          segment.text
        ),
      )}
    </p>
  );
}

function Options({ options, correctIndex }: { options: CardOptions; correctIndex?: 0 | 1 | 2 }) {
  return (
    <ol className={styles.options} aria-label="Antworten">
      {options.map((text, index) => {
        const state: AnswerOptionState =
          correctIndex === undefined
            ? "neutral"
            : index === correctIndex
              ? "correct"
              : "not-correct";
        return (
          <li key={index}>
            <AnswerOption letter={letters[index] ?? "A"} text={text} state={state} />
          </li>
        );
      })}
    </ol>
  );
}

function Body(props: QuizCardProps) {
  switch (props.view) {
    case "question":
      return <Question question={props.question} markings={props.markings} />;
    case "question-options":
      return (
        <>
          <Question question={props.question} markings={props.markings} />
          <Options options={props.options} />
        </>
      );
    case "solution":
      return (
        <>
          <Question question={props.question} markings={props.markings} />
          <Options options={props.options} correctIndex={props.correctIndex} />
          {props.funFact ? (
            <section className={styles.funFact} aria-label="Wusstest du?">
              <p className={styles.funFactTitle}>Wusstest du?</p>
              <p>{props.funFact}</p>
            </section>
          ) : null}
        </>
      );
    case "memory-cue":
      return (
        <p className={styles.memory}>
          <Mark kind="cue">{props.cue}</Mark>
        </p>
      );
    case "memory-hint":
      return (
        <>
          <p className={styles.memory}>
            <Mark kind="cue">{props.cue}</Mark>
          </p>
          <p className={styles.memoryHint}>
            <Mark kind="hint">{props.hint}</Mark>
          </p>
        </>
      );
  }
}

export function QuizCard(props: QuizCardProps) {
  const { category, difficulty } = props;
  return (
    <article
      className={`${styles.card} ${difficulty === "easy" ? styles.easy : styles.difficult}`}
      aria-label={`Karte: ${category}, ${difficultyLabel[difficulty]}`}
      data-difficulty={difficulty}
    >
      <header className={styles.header}>
        <span className={styles.category}>{category}</span>
        <span className={styles.difficulty}>{difficultyLabel[difficulty]}</span>
      </header>
      <div className={styles.body}>
        <Body {...props} />
      </div>
    </article>
  );
}
