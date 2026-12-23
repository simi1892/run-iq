import { useId } from "react";
import { Icon } from "../../icons/Icon";
import styles from "./NameInput.module.css";

export interface NameInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  error?: string;
  disabled?: boolean;
}

export function NameInput({
  label,
  value,
  onChange,
  placeholder,
  maxLength = 20,
  error,
  disabled = false,
}: NameInputProps) {
  const id = useId();
  const counterId = `${id}-counter`;
  const errorId = `${id}-error`;
  const describedBy = error ? `${errorId} ${counterId}` : counterId;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className={`${styles.input} ${error ? styles.invalid : ""}`}
        type="text"
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value.slice(0, maxLength))}
      />
      <div className={styles.meta}>
        {error ? (
          <p id={errorId} className={styles.error}>
            <Icon name="alert" />
            {error}
          </p>
        ) : null}
        <p id={counterId} className={styles.counter}>
          {value.length}/{maxLength}
        </p>
      </div>
    </div>
  );
}
