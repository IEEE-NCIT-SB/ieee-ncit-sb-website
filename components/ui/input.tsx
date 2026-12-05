"use client";

import { useState } from "react";
import { TextInput as AstryxTextInput } from "@astryxdesign/core/TextInput";
import type { InputHTMLAttributes } from "react";
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "onChange"> {
  label?: string;
  hint?: string;
  error?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

/** File control — shared density from `@/lib/design` + file-specific bits */
const fileInputClass = cn(
  ui.fieldControl,
  "text-sm text-site-muted file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-ieee-blue hover:file:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-50",
);

/**
 * Form-friendly TextInput built on Astryx (controlled bridge for server actions).
 * File inputs use a native control — Astryx TextInput only supports text/email/password.
 */
export function Input({
  label,
  hint,
  error,
  name,
  defaultValue,
  value: controlledValue,
  type = "text",
  placeholder,
  required,
  disabled,
  className,
  onChange,
  accept,
  ...rest
}: InputProps) {
  const isControlled = controlledValue !== undefined;
  const [internal, setInternal] = useState(String(defaultValue ?? ""));

  if (type === "file") {
    return (
      <div className="space-y-1.5">
        {label ? (
          <label htmlFor={name} className={ui.fieldLabel}>
            {label}
          </label>
        ) : null}
        <input
          id={name}
          type="file"
          name={name}
          accept={accept}
          required={required}
          disabled={disabled}
          className={cn(fileInputClass, className)}
          onChange={onChange}
          {...rest}
        />
        {error ? <p className={ui.fieldError}>{error}</p> : hint ? <p className={ui.fieldHint}>{hint}</p> : null}
      </div>
    );
  }

  const value = isControlled ? String(controlledValue ?? "") : internal;

  let inputType: "text" | "email" | "password" = "text";
  if (type === "email") inputType = "email";
  if (type === "password") inputType = "password";

  return (
    <>
      <AstryxTextInput
        label={label || name || "Field"}
        isLabelHidden={!label}
        htmlName={name}
        type={inputType}
        value={value}
        placeholder={placeholder}
        isRequired={required}
        isDisabled={disabled}
        className={className}
        status={error ? { type: "error", message: error } : undefined}
        onChange={(next) => {
          if (!isControlled) setInternal(next);
          onChange?.({ target: { value: next, name } } as React.ChangeEvent<HTMLInputElement>);
        }}
        {...(rest as object)}
      />
      {hint && !error ? <p className={ui.fieldHint}>{hint}</p> : null}
    </>
  );
}
