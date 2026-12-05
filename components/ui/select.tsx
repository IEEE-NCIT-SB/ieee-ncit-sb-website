"use client";

import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  label?: string;
  hint?: string;
  error?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

/** Native select wrapper — consistent density/label with the Input primitive. */
export function Select({
  label,
  hint,
  error,
  name,
  value,
  defaultValue,
  onChange,
  options,
  placeholder,
  disabled,
  required,
  className,
}: SelectProps) {
  const id = useId();
  return (
    <div className={cn("space-y-1.5", className)}>
      {label ? (
        <label htmlFor={id} className={ui.fieldLabel}>
          {label}
          {required ? <span className="text-status-danger"> *</span> : null}
        </label>
      ) : null}
      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          required={required}
          aria-invalid={!!error}
          onChange={(e) => onChange?.(e.target.value)}
          className={cn(ui.selectControl, "appearance-none pr-10")}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={18}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-site-muted"
          aria-hidden
        />
      </div>
      {error ? <p className={ui.fieldError}>{error}</p> : hint ? <p className={ui.fieldHint}>{hint}</p> : null}
    </div>
  );
}
