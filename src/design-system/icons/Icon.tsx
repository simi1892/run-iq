import type { ReactElement } from "react";

export type IconName = "check" | "cross" | "hint" | "arrow-right" | "info" | "alert";

export interface IconProps {
  name: IconName;
  /** Accessible label. Without it the icon is decorative and hidden from assistive technology. */
  label?: string;
}

const paths: Record<IconName, ReactElement> = {
  check: <path d="M4 12.5l5 5L20 6.5" />,
  cross: <path d="M6 6l12 12M18 6L6 18" />,
  hint: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z" />
    </>
  ),
  "arrow-right": <path d="M4 12h15M13 6l6 6-6 6" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.5" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3l10 18H2L12 3z" />
      <path d="M12 10v5M12 17.5v.5" />
    </>
  ),
};

export function Icon({ name, label }: IconProps) {
  const accessibility = label
    ? { role: "img" as const, "aria-label": label }
    : { "aria-hidden": true as const, focusable: "false" as const };
  return (
    <svg
      viewBox="0 0 24 24"
      style={{ width: "var(--size-icon)", height: "var(--size-icon)", flexShrink: 0 }}
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="square"
      strokeLinejoin="miter"
      {...accessibility}
    >
      {paths[name]}
    </svg>
  );
}
