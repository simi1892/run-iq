import { useState, type CSSProperties } from "react";
import styles from "./Docs.module.css";
import { tokenCatalog, type TokenGroup } from "./tokenCatalog";

function readToken(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function useTokenValues(): Record<string, string> {
  const [values] = useState(() =>
    Object.fromEntries(tokenCatalog.map(({ name }) => [name, readToken(name)])),
  );
  return values;
}

function Preview({ name, group }: { name: string; group: TokenGroup }) {
  const value = `var(${name})`;
  switch (group) {
    case "Farbe":
      return <span className={styles.preview} style={{ background: value }} />;
    case "Schatten":
      return name.startsWith("--shadow-offset") ? (
        <span className={styles.shadowPreview} />
      ) : (
        <span className={styles.shadowPreview} style={{ boxShadow: value }} />
      );
    case "Abstand und Grösse":
      return name.startsWith("--space-") ? (
        <span className={styles.spacePreview} style={{ width: value }} />
      ) : (
        <span className={styles.shadowPreview} />
      );
    case "Typografie": {
      const style: CSSProperties = name.startsWith("--text-")
        ? { fontSize: value }
        : name.startsWith("--weight-")
          ? { fontWeight: value }
          : {};
      return (
        <span className={styles.typePreview} style={style}>
          Aa
        </span>
      );
    }
    case "Rahmen und Ecken":
      return (
        <span
          className={styles.shadowPreview}
          style={name.startsWith("--radius-") ? { borderRadius: value } : {}}
        />
      );
    default:
      return <span className={styles.shadowPreview} />;
  }
}

export function TokenTable({ group }: { group: TokenGroup }) {
  const values = useTokenValues();
  return (
    <section className={styles.section} aria-labelledby={`tokens-${group}`}>
      <h2 id={`tokens-${group}`}>{group}</h2>
      <ul className={styles.list}>
        {tokenCatalog
          .filter((token) => token.group === group)
          .map((token) => (
            <li key={token.name} className={styles.item}>
              <Preview name={token.name} group={token.group} />
              <span className={styles.text}>
                <code className={styles.name}>{token.name}</code>
                <span className={styles.value}>{values[token.name] ?? ""}</span>
                <span>{token.usage}</span>
              </span>
            </li>
          ))}
      </ul>
    </section>
  );
}
