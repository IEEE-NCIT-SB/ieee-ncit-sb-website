"use client";

import { useId, useState } from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  error?: string;
  className?: string;
}

/** Custom checkbox (supports indeterminate). Pair with a visible label. */
export function Checkbox({
  checked,
  defaultChecked = false,
  indeterminate = false,
  onChange,
  disabled,
  label,
  error,
  className,
}: CheckboxProps) {
  const id = useId();
  const isControlled = checked !== undefined;
  const [internal, setInternal] = useState(defaultChecked);
  const value = isControlled ? checked : internal;

  function toggle() {
    if (disabled) return;
    const next = !value;
    if (!isControlled) setInternal(next);
    onChange?.(next);
  }

  return (
    <div className={cn("flex items-start gap-2.5", className)}>
      <button
        type="button"
        role="checkbox"
        id={id}
        aria-checked={indeterminate ? "mixed" : value}
        aria-invalid={!!error}
        disabled={disabled}
        onClick={toggle}
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan focus-visible:ring-offset-2",
          value || indeterminate
            ? "border-ieee-blue bg-ieee-blue text-white"
            : "border-site-line bg-white text-transparent",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        {indeterminate ? <Minus size={14} strokeWidth={3} /> : value ? <Check size={14} strokeWidth={3} /> : null}
      </button>
      {label ? (
        <label htmlFor={id} className={cn("select-none text-base", disabled ? "opacity-60" : "text-site-ink")}>
          {label}
        </label>
      ) : null}
      {error ? <span className="sr-only">{error}</span> : null}
    </div>
  );
}
