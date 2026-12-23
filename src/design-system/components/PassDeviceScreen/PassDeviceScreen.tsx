import { Button } from "../Button/Button";
import styles from "./PassDeviceScreen.module.css";

export interface PassDeviceScreenProps {
  playerName: string;
  /** Shown above the prompt, e.g. "Die Gedächtnisrunde beginnt". */
  message?: string;
  onConfirm: () => void;
}

/** Hand-over screen between turns. It never shows card content. */
export function PassDeviceScreen({ playerName, message, onConfirm }: PassDeviceScreenProps) {
  return (
    <section className={styles.screen} aria-labelledby="pass-device-prompt">
      <div className={styles.content}>
        {message ? <p className={styles.message}>{message}</p> : null}
        <h2 id="pass-device-prompt" className={styles.prompt}>
          Gib das Gerät an <span className={styles.name}>{playerName}</span> weiter
        </h2>
        <Button variant="primary" fullWidth icon="arrow-right" onClick={onConfirm}>
          Ich bin {playerName} – los geht's
        </Button>
      </div>
    </section>
  );
}
