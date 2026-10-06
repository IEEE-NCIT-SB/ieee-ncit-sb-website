"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, CircleAlert, Info, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type FeedbackVariant = "success" | "error" | "info";

export type FeedbackMessage = {
  variant: FeedbackVariant;
  title: string;
  message?: string;
};

type Toast = FeedbackMessage & { id: number };
type FeedbackContextValue = { notify: (message: FeedbackMessage) => void };

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

const appearance: Record<FeedbackVariant, { icon: LucideIcon; frame: string; iconColor: string }> = {
  success: {
    icon: CheckCircle2,
    frame: "border-status-success-line bg-status-success-tint text-status-success-strong",
    iconColor: "text-status-success-strong",
  },
  error: {
    icon: CircleAlert,
    frame: "border-status-danger-line bg-status-danger-tint text-status-danger-strong",
    iconColor: "text-status-danger-strong",
  },
  info: {
    icon: Info,
    frame: "border-brand-200 bg-brand-50 text-ieee-navy",
    iconColor: "text-ieee-blue",
  },
};

function FeedbackContent({ variant, title, message }: FeedbackMessage) {
  const { icon: Icon, iconColor } = appearance[variant];

  return (
    <>
      <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", iconColor)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-snug">{title}</p>
        {message ? <p className="mt-1 text-sm leading-relaxed opacity-90">{message}</p> : null}
      </div>
    </>
  );
}

export function FeedbackAlert({
  variant,
  title,
  message,
  className,
}: FeedbackMessage & { className?: string }) {
  const { frame } = appearance[variant];

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn("flex items-start gap-3 rounded-xl border p-4", frame, className)}
    >
      <FeedbackContent variant={variant} title={title} message={message} />
    </div>
  );
}

export function DashboardFeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  const timers = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer !== undefined) window.clearTimeout(timer);
    timers.current.delete(id);
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback((message: FeedbackMessage) => {
    const id = ++nextId.current;
    setToasts((current) => [...current, { ...message, id }].slice(-4));
    timers.current.set(id, window.setTimeout(() => dismiss(id), 6000));
  }, [dismiss]);

  useEffect(() => () => {
    for (const timer of timers.current.values()) window.clearTimeout(timer);
    timers.current.clear();
  }, []);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <div
        aria-label="Notifications"
        className="pointer-events-none fixed inset-x-0 top-16 z-[80] mx-auto flex w-full max-w-xl flex-col gap-3 px-4 sm:inset-x-auto sm:right-4 sm:mx-0 sm:px-0"
      >
        {toasts.map((toast) => {
          const { frame } = appearance[toast.variant];
          return (
            <div
              key={toast.id}
              role={toast.variant === "error" ? "alert" : "status"}
              className={cn(
                "pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-4 shadow-lg",
                frame,
              )}
            >
              <FeedbackContent variant={toast.variant} title={toast.title} message={toast.message} />
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-site-muted transition-colors hover:bg-white/80 hover:text-ieee-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </FeedbackContext.Provider>
  );
}

export function useDashboardFeedback() {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error("Dashboard feedback must be used inside DashboardFeedbackProvider.");
  }
  return context;
}
