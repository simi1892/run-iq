import type { ReactNode } from "react";
import styles from "./Screen.module.css";

export interface ScreenProps {
  children: ReactNode;
}

/** Page frame: paper background, page padding and a centered maximum width. */
export function Screen({ children }: ScreenProps) {
  return (
    <div className={styles.screen} data-layout="screen">
      <div className={styles.content}>{children}</div>
    </div>
  );
}
