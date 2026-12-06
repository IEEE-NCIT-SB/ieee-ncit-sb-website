"use client";

import { useId } from "react";
import type { InputHTMLAttributes } from "react";
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  hint?: string;
  error?: string;
}

/** File control — shared density from `@/lib/design` + file-specific bits */
const fileInputClass = cn(
  ui.fieldControl,
  "cursor-pointer text-sm text-site-muted file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-ieee-blue hover:file:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-50",
);

/**
 * Accessible, consistently boxed form input built on native controls and
 * shared `@/lib/design` tokens, with `*` indicator for required fields.
 */
export function Input({
  id,
  label,
  hint,
  error,
  name,
  type = "text",
  required,
  disabled,
  className,
  value,
  defaultValue,
  "aria-describedby": ariaDescribedByProp,
  ...rest
}: InputProps) {
  const generatedId = useId();
  const inputId = id || name || generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const describedBy =
    [
      ariaDescribedByProp,
      error ? errorId : undefined,
      !error && hint ? hintId : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const isFile = type === "file";
  const valueProps =
    !isFile && value !== undefined ? { value } : { defaultValue };

  return (
    <div className="space-y-1.5">
      {label ? (
        <label htmlFor={inputId} className={ui.fieldLabel}>
          {label}
          {required ? (
            <span className="text-status-danger" aria-hidden="true">
              {" "}
              *
            </span>
          ) : null}
        </label>
      ) : null}
      <input
        id={inputId}
        name={name}
        type={type}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn(
          isFile ? fileInputClass : ui.fieldControl,
          error &&
            "border-status-danger focus:border-status-danger focus:ring-status-danger/25",
          className,
        )}
        {...valueProps}
        {...rest}
      />
      {error ? (
        <p id={errorId} role="alert" className={ui.fieldError}>
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className={ui.fieldHint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
