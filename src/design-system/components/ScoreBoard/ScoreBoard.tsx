import { Icon } from "../../icons/Icon";
import styles from "./ScoreBoard.module.css";
import { formatChange, type ScoreChange } from "./formatChange";

export type PlayerIndex = 0 | 1;
export type { ScoreChange };

export interface PlayerDisplayData {
  /** 1–20 characters; wraps, never truncated. */
  name: string;
  /** Display range 52–196. */
  iq: number;
  lastChange?: ScoreChange;
}

export type ScoreResult = { kind: "winner"; winner: PlayerIndex } | { kind: "draw" };

export interface ScoreBoardProps {
  players: readonly [PlayerDisplayData, PlayerDisplayData];
  activePlayer?: PlayerIndex;
  /** Result view. When set, `activePlayer` is ignored. */
  result?: ScoreResult;
}

function announcement(players: ScoreBoardProps["players"]): string {
  return players
    .filter((player) => player.lastChange !== undefined)
    .map((player) => {
      const change = player.lastChange ?? 0;
      const word = change > 0 ? "plus" : "minus";
      return `${player.name}: ${word} ${Math.abs(change)}, IQ ${player.iq}`;
    })
    .join(". ");
}

export function ScoreBoard({ players, activePlayer, result }: ScoreBoardProps) {
  const active = result ? undefined : activePlayer;
  return (
    <section className={styles.board} aria-label="Punktestand">
      <div className={styles.panels}>
        {players.map((player, index) => {
          const isActive = active === index;
          const isWinner = result?.kind === "winner" && result.winner === index;
          return (
            <div
              key={index}
              className={[
                styles.panel,
                isActive ? styles.active : "",
                isWinner ? styles.winner : "",
              ].join(" ")}
              data-player={index}
            >
              <p className={styles.name}>{player.name}</p>
              <p className={styles.score}>
                <span className={styles.label}>IQ</span>
                <span className={styles.iq}>{player.iq}</span>
              </p>
              <div className={styles.badges}>
                {player.lastChange !== undefined ? (
                  <span
                    className={`${styles.change} ${player.lastChange > 0 ? styles.up : styles.down}`}
                  >
                    {formatChange(player.lastChange)}
                  </span>
                ) : null}
                {isActive ? (
                  <span className={styles.turn}>
                    <Icon name="arrow-right" />
                    am Zug
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
      {result ? (
        <p className={styles.result}>
          {result.kind === "winner" ? `${players[result.winner].name} gewinnt` : "Unentschieden"}
        </p>
      ) : null}
      <p className="visually-hidden" aria-live="polite">
        {announcement(players)}
      </p>
    </section>
  );
}
