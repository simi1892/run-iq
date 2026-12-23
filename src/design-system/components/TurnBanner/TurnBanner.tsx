import styles from "./TurnBanner.module.css";

export type Round = "quiz" | "memory";

export interface TurnBannerProps {
  playerName: string;
  round: Round;
  /** 1-based. */
  cardNumber: number;
  cardTotal?: number;
}

const roundLabel: Record<Round, string> = {
  quiz: "Quizrunde",
  memory: "Gedächtnisrunde",
};

export function TurnBanner({ playerName, round, cardNumber, cardTotal = 12 }: TurnBannerProps) {
  return (
    <section className={styles.banner} aria-label="Spielzug">
      <p className={styles.player}>{playerName} ist am Zug</p>
      <p className={styles.meta}>
        <span className={styles.round}>{roundLabel[round]}</span>
        <span>
          Karte {cardNumber} von {cardTotal}
        </span>
      </p>
    </section>
  );
}
