"use client";

import { useState } from "react";
import { TextInput as AstryxTextInput } from "@astryxdesign/core/TextInput";
import type { InputHTMLAttributes } from "react";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "onChange"> {
  label?: string;
  error?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

/**
 * Form-friendly TextInput built on Astryx (controlled bridge for server actions).
 */
export function Input({
  label,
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
  ...rest
}: InputProps) {
  const isControlled = controlledValue !== undefined;
  const [internal, setInternal] = useState(String(defaultValue ?? ""));
  const value = isControlled ? String(controlledValue ?? "") : internal;

  let inputType: "text" | "email" | "password" = "text";
  if (type === "email") inputType = "email";
  if (type === "password") inputType = "password";

  return (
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
  );
}
