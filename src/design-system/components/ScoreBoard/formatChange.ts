export type ScoreChange = 4 | 2 | -2;

const MINUS = "\u2212";

/** Formats a score change as "+4", "+2" or "−2" (with a real minus sign). */
export function formatChange(change: ScoreChange): string {
  return change > 0 ? `+${change}` : `${MINUS}${Math.abs(change)}`;
}
