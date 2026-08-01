"use client";

import { useState } from "react";
import { TextArea as AstryxTextArea } from "@astryxdesign/core/TextArea";
import type { TextareaHTMLAttributes } from "react";

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> {
  label?: string;
  error?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

/**
 * Form-friendly TextArea built on Astryx.
 */
export function Textarea({
  label,
  error,
  name,
  defaultValue,
  value: controlledValue,
  placeholder,
  required,
  disabled,
  className,
  onChange,
  rows,
  ...rest
}: TextareaProps) {
  const isControlled = controlledValue !== undefined;
  const [internal, setInternal] = useState(String(defaultValue ?? ""));
  const value = isControlled ? String(controlledValue ?? "") : internal;

  return (
    <AstryxTextArea
      label={label || name || "Message"}
      isLabelHidden={!label}
      htmlName={name}
      value={value}
      placeholder={placeholder}
      isRequired={required}
      isDisabled={disabled}
      className={className}
      rows={rows}
      status={error ? { type: "error", message: error } : undefined}
      onChange={(next) => {
        if (!isControlled) setInternal(next);
        onChange?.({ target: { value: next, name } } as React.ChangeEvent<HTMLTextAreaElement>);
      }}
      {...(rest as object)}
    />
  );
}
