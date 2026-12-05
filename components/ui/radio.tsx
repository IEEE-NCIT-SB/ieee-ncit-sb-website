"use client";

import { createContext, useContext, useId, useState } from "react";
import { cn } from "@/lib/utils";

interface RadioGroupContext {
  name: string;
  value: string;
  onSelect: (value: string) => void;
  disabled?: boolean;
}

const Ctx = createContext<RadioGroupContext | null>(null);

export interface RadioGroupProps {
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  label?: string;
  orientation?: "vertical" | "horizontal";
  className?: string;
  children: React.ReactNode;
}

/** Groups related radios; shares name/value and updates selection. */
export function RadioGroup({
  name,
  value,
  defaultValue,
  onChange,
  disabled,
  label,
  orientation = "vertical",
  className,
  children,
}: RadioGroupProps) {
  const autoName = useId();
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState(defaultValue ?? "");

  const select = (next: string) => {
    if (!isControlled) setInternal(next);
    onChange?.(next);
  };

  return (
    <Ctx.Provider value={{ name: name ?? autoName, value: isControlled ? value : internal, onSelect: select, disabled }}>
      {label ? <p className="mb-2 text-sm font-medium text-site-ink">{label}</p> : null}
      <div
        role="radiogroup"
        aria-label={label}
        className={cn("gap-2", orientation === "vertical" ? "flex flex-col" : "flex flex-wrap", className)}
      >
        {children}
      </div>
    </Ctx.Provider>
  );
}

export interface RadioProps {
  value: string;
  label?: string;
  disabled?: boolean;
  className?: string;
}

/** Single radio. Must be rendered inside <RadioGroup>. */
export function Radio({ value, label, disabled, className }: RadioProps) {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("Radio must be used within <RadioGroup>");
  const checked = ctx.value === value;
  const isDisabled = disabled || ctx.disabled;

  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-2.5 text-base text-site-ink",
        isDisabled && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      <input
        type="radio"
        name={ctx.name}
        value={value}
        checked={checked}
        disabled={isDisabled}
        onChange={() => ctx.onSelect(value)}
        className="sr-only"
      />
      <span
        aria-hidden
        className={cn(
          "flex h-5 w-5 items-center justify-center rounded-full border transition-colors",
          checked ? "border-ieee-blue" : "border-site-line bg-white",
        )}
      >
        <span
          className={cn(
            "h-2.5 w-2.5 rounded-full bg-ieee-blue transition-transform duration-[var(--dur-fast)]",
            checked ? "scale-100" : "scale-0",
          )}
        />
      </span>
      {label}
    </label>
  );
}
