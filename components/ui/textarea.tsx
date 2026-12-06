"use client";

import { useId } from "react";
import type { TextareaHTMLAttributes } from "react";
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

/**
 * Accessible, consistently boxed textarea built on native controls and
 * shared `@/lib/design` tokens, with `*` indicator for required fields.
 */
export function Textarea({
  id,
  label,
  hint,
  error,
  name,
  required,
  disabled,
  className,
  rows = 4,
  value,
  defaultValue,
  "aria-describedby": ariaDescribedByProp,
  ...rest
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id || name || generatedId;
  const errorId = `${textareaId}-error`;
  const hintId = `${textareaId}-hint`;

  const describedBy =
    [
      ariaDescribedByProp,
      error ? errorId : undefined,
      !error && hint ? hintId : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const valueProps = value !== undefined ? { value } : { defaultValue };

  return (
    <div className="space-y-1.5">
      {label ? (
        <label htmlFor={textareaId} className={ui.fieldLabel}>
          {label}
          {required ? (
            <span className="text-status-danger" aria-hidden="true">
              {" "}
              *
            </span>
          ) : null}
        </label>
      ) : null}
      <textarea
        id={textareaId}
        name={name}
        rows={rows}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn(
          ui.fieldControl,
          "min-h-[7rem] resize-y",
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
