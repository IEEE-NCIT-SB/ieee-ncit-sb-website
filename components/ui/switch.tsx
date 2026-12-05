"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
  size?: "sm" | "md";
  className?: string;
}

/** Accessible on/off toggle. Shares label state with an adjacent text block. */
export function Switch({
  checked,
  defaultChecked = false,
  onChange,
  disabled,
  label,
  description,
  size = "md",
  className,
}: SwitchProps) {
  const id = useId();
  const isControlled = checked !== undefined;
  const [internal, setInternal] = useState(defaultChecked);
  const value = isControlled ? checked : internal;

  const dims = size === "sm" ? { track: "h-5 w-9", knob: "h-4 w-4", on: "translate-x-4" } : { track: "h-6 w-11", knob: "h-5 w-5", on: "translate-x-5" };

  function toggle() {
    if (disabled) return;
    const next = !value;
    if (!isControlled) setInternal(next);
    onChange?.(next);
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <button
        type="button"
        role="switch"
        id={id}
        aria-checked={value}
        aria-label={label}
        disabled={disabled}
        onClick={toggle}
        className={cn(
          "relative inline-flex shrink-0 items-center rounded-full border border-transparent transition-colors duration-[var(--dur-base)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan focus-visible:ring-offset-2",
          dims.track,
          value ? "bg-ieee-blue" : "bg-site-line",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <span
          className={cn(
            "inline-block transform rounded-full bg-white shadow-[var(--shadow-sm)] transition-transform duration-[var(--dur-base)]",
            dims.knob,
            value ? dims.on : "translate-x-0.5",
          )}
        />
      </button>
      {(label || description) && (
        <label htmlFor={id} className={cn("select-none", disabled && "opacity-60")}>
          {label ? <span className="block text-base font-medium text-site-ink">{label}</span> : null}
          {description ? <span className="block text-sm text-site-muted">{description}</span> : null}
        </label>
      )}
    </div>
  );
}
