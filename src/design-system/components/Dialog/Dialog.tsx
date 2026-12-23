import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "../Button/Button";
import styles from "./Dialog.module.css";

export interface DialogAction {
  label: string;
  onClick: () => void;
}

export interface DialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  primaryAction: DialogAction;
  /** Usually "Abbrechen". */
  secondaryAction?: DialogAction | undefined;
  dismissible?: boolean;
  /** Called on Escape or a backdrop click when dismissible. */
  onDismiss?: () => void;
}

const FOCUSABLE =
  'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/** Keeps Tab and Shift+Tab inside the dialog. */
function trapFocus(dialog: HTMLDialogElement, event: KeyboardEvent<HTMLDialogElement>) {
  const focusable = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)];
  const first = focusable[0];
  const last = focusable.at(-1);
  if (!first || !last) return;
  const active = document.activeElement;
  if (event.shiftKey && (active === first || !dialog.contains(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
    event.preventDefault();
    first.focus();
  }
}

/** Modal dialog on a native `<dialog>`; `open` is fully controlled by the caller. */
export function Dialog({
  open,
  title,
  children,
  primaryAction,
  secondaryAction,
  dismissible = true,
  onDismiss,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocus.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
      returnFocus.current?.focus();
      returnFocus.current = null;
    }
  }, [open]);

  const dismiss = () => {
    if (dismissible) onDismiss?.();
  };

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        // The caller closes the dialog by setting `open` to false.
        event.preventDefault();
        dismiss();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          dismiss();
        } else if (event.key === "Tab") {
          trapFocus(event.currentTarget, event);
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      {/* Focusable so long content can be scrolled with the keyboard. */}
      <div className={styles.body} data-dialog-body="" tabIndex={0}>
        {children}
      </div>
      <div className={styles.actions}>
        {secondaryAction ? (
          <Button variant="secondary" onClick={secondaryAction.onClick}>
            {secondaryAction.label}
          </Button>
        ) : null}
        <Button variant="primary" onClick={primaryAction.onClick}>
          {primaryAction.label}
        </Button>
      </div>
    </dialog>
  );
}
