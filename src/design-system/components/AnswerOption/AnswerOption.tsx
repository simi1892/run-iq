import { Icon } from "../../icons/Icon";
import styles from "./AnswerOption.module.css";

export type OptionLetter = "A" | "B" | "C";
export type AnswerOptionState = "neutral" | "correct" | "not-correct";

export interface AnswerOptionProps {
  letter: OptionLetter;
  text: string;
  state?: AnswerOptionState;
}

/** A display-only answer option; answers are given aloud, never selected. */
export function AnswerOption({ letter, text, state = "neutral" }: AnswerOptionProps) {
  return (
    <div className={`${styles.option} ${styles[stateClass[state]]}`} data-state={state}>
      <span className={styles.letter} aria-hidden="true">
        {letter}
      </span>
      <span className={styles.text}>
        <span className="visually-hidden">Antwort {letter}: </span>
        {text}
      </span>
      {state === "correct" ? (
        <span className={styles.badge}>
          <Icon name="check" />
          Richtig
        </span>
      ) : null}
    </div>
  );
}

const stateClass = {
  neutral: "neutral",
  correct: "correct",
  "not-correct": "notCorrect",
} as const;
