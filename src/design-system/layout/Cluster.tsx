import type { ReactNode } from "react";
import styles from "./Cluster.module.css";
import gaps from "./gaps.module.css";
import type { SpaceToken } from "./space";

export interface ClusterProps {
  gap?: SpaceToken;
  align?: "start" | "center" | "end" | "stretch";
  children: ReactNode;
}

/** Horizontal group that wraps on narrow screens. */
export function Cluster({ gap = "3", align = "center", children }: ClusterProps) {
  return (
    <div className={`${styles.cluster} ${styles[align]} ${gaps[`gap${gap}`]}`}>{children}</div>
  );
}
