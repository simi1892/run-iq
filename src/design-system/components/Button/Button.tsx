import { useState, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { Icon, type IconName } from "../../icons/Icon";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "positive" | "negative";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  variant?: ButtonVariant;
  /** Leading decorative icon. */
  icon?: IconName;
  fullWidth?: boolean;
  /** Visible German label. */
  children: ReactNode;
}

const PRESS_KEYS = new Set([" ", "Enter"]);

export function Button({
  variant = "primary",
  icon,
  fullWidth = false,
  type = "button",
  children,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...rest
}: ButtonProps) {
  // Mirrors :active so the press-down effect also shows for keyboard presses.
  const [pressed, setPressed] = useState(false);
  const release = () => setPressed(false);

  return (
    <button
      {...rest}
      type={type}
      className={[styles.button, styles[variant], fullWidth ? styles.fullWidth : ""].join(" ")}
      data-pressed={pressed || undefined}
      onPointerDown={(event) => {
        setPressed(true);
        onPointerDown?.(event);
      }}
      onPointerUp={(event) => {
        release();
        onPointerUp?.(event);
      }}
      onPointerLeave={(event) => {
        release();
        onPointerLeave?.(event);
      }}
      onPointerCancel={(event) => {
        release();
        onPointerCancel?.(event);
      }}
      onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
        if (PRESS_KEYS.has(event.key)) setPressed(true);
        onKeyDown?.(event);
      }}
      onKeyUp={(event: KeyboardEvent<HTMLButtonElement>) => {
        if (PRESS_KEYS.has(event.key)) release();
        onKeyUp?.(event);
      }}
      onBlur={(event) => {
        release();
        onBlur?.(event);
      }}
    >
      {icon ? <Icon name={icon} /> : null}
      <span>{children}</span>
    </button>
  );
}
