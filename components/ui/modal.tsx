"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
} as const;

/** Accessible dialog: portal, focus trap, ESC + backdrop close, scroll lock. */
export function Modal({ open, onClose, title, description, children, footer, size = "md", className }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useRef(`modal-${Math.random().toString(36).slice(2)}`).current;

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    focusables?.[0]?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && focusables && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
    >
      <div
        className="absolute inset-0 bg-site-ink/50 backdrop-blur-[1px]"
        aria-hidden
        onClick={onClose}
      />
      <div
        ref={panelRef}
        className={cn(
          "relative w-full rounded-[var(--radius-xl)] border border-site-line bg-white shadow-[var(--shadow-lg)]",
          sizeMap[size],
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-site-line px-6 py-4">
          <div>
            {title ? (
              <h2 id={titleId} className="font-display text-xl font-semibold text-site-ink">
                {title}
              </h2>
            ) : null}
            {description ? <p className="mt-1 text-sm text-site-muted">{description}</p> : null}
          </div>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="-mr-2 shrink-0 rounded-md p-1.5 text-site-muted transition-colors hover:bg-site-tint hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan"
            >
              <X size={20} aria-hidden />
            </button>
          ) : null}
        </div>
        <div className="px-6 py-5 text-base text-site-ink">{children}</div>
        {footer ? (
          <div className="flex justify-end gap-3 border-t border-site-line px-6 py-4">{footer}</div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
