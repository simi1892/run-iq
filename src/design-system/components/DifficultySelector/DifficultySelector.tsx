import { Icon } from "../../icons/Icon";
import type { Difficulty } from "../QuizCard/QuizCard";
import styles from "./DifficultySelector.module.css";

export interface DifficultySelectorProps {
  value: Difficulty | null;
  onChange: (value: Difficulty) => void;
  legend?: string;
  /** Radio group name. */
  name?: string;
}

const choices: readonly { value: Difficulty; label: string }[] = [
  { value: "easy", label: "Einfach" },
  { value: "difficult", label: "Schwierig" },
];

export function DifficultySelector({
  value,
  onChange,
  legend = "Schwierigkeit wählen",
  name = "difficulty",
}: DifficultySelectorProps) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>{legend}</legend>
      <div className={styles.tiles}>
        {choices.map((choice) => {
          const checked = value === choice.value;
          return (
            <label
              key={choice.value}
              className={`${styles.tile} ${choice.value === "easy" ? styles.easy : styles.difficult}`}
              data-checked={checked || undefined}
            >
              <input
                className="visually-hidden"
                type="radio"
                name={name}
                value={choice.value}
                checked={checked}
                onChange={() => onChange(choice.value)}
              />
              <span className={styles.label}>{choice.label}</span>
              {checked ? (
                <span className={styles.check}>
                  <Icon name="check" />
                </span>
              ) : null}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
