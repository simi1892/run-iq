import { Button } from "../Button/Button";
import styles from "./JudgeControls.module.css";

export interface JudgeControlsProps {
  onCorrect: () => void;
  onWrong: () => void;
  disabled?: boolean;
}

export function JudgeControls({ onCorrect, onWrong, disabled = false }: JudgeControlsProps) {
  return (
    <div className={styles.controls} role="group" aria-label="Antwort bewerten">
      <Button variant="positive" icon="check" fullWidth disabled={disabled} onClick={onCorrect}>
        Richtig
      </Button>
      <Button variant="negative" icon="cross" fullWidth disabled={disabled} onClick={onWrong}>
        Falsch
      </Button>
    </div>
  );
}
