"use client";

import { createContext, useContext, useState, type FormEvent, type FormHTMLAttributes, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useDashboardFeedback } from "./feedback";

type DashboardFormAction = (formData: FormData) => Promise<unknown>;
type ActionFormState = { pending: boolean };

const ActionFormContext = createContext<ActionFormState>({ pending: false });

export function DashboardActionForm({
  action,
  successTitle = "Changes saved",
  successMessage,
  errorMessage,
  children,
  ...formProps
}: Omit<FormHTMLAttributes<HTMLFormElement>, "action" | "onSubmit"> & {
  action: DashboardFormAction;
  successTitle?: string;
  successMessage: string;
  errorMessage: string;
  children: ReactNode;
}) {
  const { notify } = useDashboardFeedback();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const formData = new FormData(event.currentTarget);
    setPending(true);
    try {
      await action(formData);
      notify({ variant: "success", title: successTitle, message: successMessage });
      router.refresh();
    } catch (error) {
      notify({
        variant: "error",
        title: "Couldn’t save those changes",
        message: error instanceof Error && error.message ? error.message : errorMessage,
      });
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <ActionFormContext.Provider value={{ pending }}>
      <form {...formProps} onSubmit={handleSubmit} aria-busy={pending}>
        {children}
      </form>
    </ActionFormContext.Provider>
  );
}

export function DashboardSubmitButton({
  children,
  pendingLabel = "Saving…",
  ...buttonProps
}: ButtonProps & { pendingLabel?: string }) {
  const { pending } = useContext(ActionFormContext);

  return (
    <Button
      {...buttonProps}
      type="submit"
      disabled={pending || buttonProps.disabled}
      aria-busy={pending}
    >
      {pending ? (
        <>
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          {pendingLabel}
        </>
      ) : children}
    </Button>
  );
}
