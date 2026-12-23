import type { ReactNode } from "react";
import gaps from "./gaps.module.css";
import type { SpaceToken } from "./space";
import styles from "./Stack.module.css";

export type { SpaceToken };

export interface StackProps {
  gap?: SpaceToken;
  children: ReactNode;
}

/** Vertical flow with a token gap. */
export function Stack({ gap = "4", children }: StackProps) {
  return <div className={`${styles.stack} ${gaps[`gap${gap}`]}`}>{children}</div>;
}
