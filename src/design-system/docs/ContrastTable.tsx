import { useState } from "react";
import { approvedPairs, contrastRatio } from "./contrast";
import styles from "./Docs.module.css";

function readToken(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function ContrastTable() {
  const [ratios] = useState(() =>
    approvedPairs.map(({ foreground, background }) =>
      contrastRatio(readToken(foreground), readToken(background)),
    ),
  );

  return (
    <section className={styles.section} aria-labelledby="contrast-heading">
      <h2 id="contrast-heading">Kontrast</h2>
      <ul className={styles.list}>
        {approvedPairs.map((pair, index) => (
          <li key={`${pair.foreground}-${pair.background}`} className={styles.item}>
            {pair.minimum >= 4.5 ? (
              <span
                className={styles.contrastSample}
                style={{ color: `var(${pair.foreground})`, background: `var(${pair.background})` }}
              >
                Aa
              </span>
            ) : (
              <span
                className={styles.preview}
                style={{
                  background: `var(${pair.background})`,
                  borderColor: `var(${pair.foreground})`,
                }}
              />
            )}
            <span className={styles.text}>
              <span className={styles.name}>{pair.usage}</span>
              <code className={styles.value}>
                {pair.foreground} auf {pair.background}
              </code>
              <span>
                {ratios[index] === undefined ? "…" : `${ratios[index].toFixed(2)}:1`} (mindestens{" "}
                {pair.minimum}:1)
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
