"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { updateOwnProfile, type ProfileUpdateState } from "@/lib/actions/profile";
import { Alert } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";

export type ProfileFormInitial = {
  name: string;
  bio: string;
  batch: string;
  branch: string;
  image: string;
};

const initialState: ProfileUpdateState = { success: false, message: "", fieldErrors: {} };

const FIELD_ORDER = ["name", "bio", "batch", "branch", "image"] as const;

const COMPLETENESS_STEPS: { key: keyof ProfileFormInitial; hint: string }[] = [
  { key: "name", hint: "Add your name so officers can recognize you." },
  { key: "bio", hint: "Add a short bio — a line about your work or interests is plenty." },
  { key: "image", hint: "Add a photo so people can put a face to your name." },
  { key: "batch", hint: "Add your batch (start year) for branch records." },
  { key: "branch", hint: "Add your branch or course." },
];

export function ProfileForm({ initial }: { initial: ProfileFormInitial }) {
  const [state, formAction, pending] = useActionState(updateOwnProfile, initialState);
  const [values, setValues] = useState<ProfileFormInitial>(initial);

  const set = (key: keyof ProfileFormInitial) => (e: { target: { value: string } }) =>
    setValues((prev) => ({ ...prev, [key]: e.target.value }));

  const filled = useMemo(
    () =>
      COMPLETENESS_STEPS.map((step) => ({
        ...step,
        done: step.key === "name" ? values.name.trim().length >= 2 : values[step.key].trim() !== "",
      })),
    [values],
  );
  const doneCount = filled.filter((step) => step.done).length;
  const nextStep = filled.find((step) => !step.done);

  // Move focus to the first invalid field after a failed save.
  useEffect(() => {
    if (state.success || Object.keys(state.fieldErrors).length === 0) return;
    const first = FIELD_ORDER.find((field) => state.fieldErrors[field]);
    if (first) document.getElementById(first)?.focus();
  }, [state]);

  // Warn before losing unsaved edits (refresh / navigation away).
  const dirty = useMemo(() => JSON.stringify(values) !== JSON.stringify(initial), [values, initial]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <section className={ui.panel} aria-labelledby="profile-details-heading">
      <h2 id="profile-details-heading" className={ui.sectionTitle}>
        Profile details
      </h2>
      <p className="mt-1 text-sm text-site-muted">
        This is how branch officers see you in the portal. Empty fields are kept empty — clearing a
        field removes it.
      </p>

      <div className="mt-5">
        <Progress
          value={doneCount}
          max={COMPLETENESS_STEPS.length}
          label="Profile completeness"
          showValue
        />
        {nextStep ? (
          <p className="mt-1.5 text-sm text-site-muted">{nextStep.hint}</p>
        ) : (
          <p className="mt-1.5 text-sm text-site-muted">Your profile is complete. Thank you.</p>
        )}
      </div>

      {state.message ? (
        <div className="mt-5">
          <Alert variant={state.success ? "success" : "error"}>{state.message}</Alert>
        </div>
      ) : null}

      <form action={formAction} className="mt-6 space-y-4" noValidate>
        <Input
          name="name"
          label="Name"
          autoComplete="name"
          required
          value={values.name}
          onChange={set("name")}
          error={state.fieldErrors.name}
        />
        <Textarea
          name="bio"
          label="Bio"
          rows={3}
          value={values.bio}
          onChange={set("bio")}
          error={state.fieldErrors.bio}
          hint="500 characters maximum."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="batch"
            label="Batch"
            placeholder="2022…"
            value={values.batch}
            onChange={set("batch")}
            error={state.fieldErrors.batch}
            hint="Start year, for example 2022."
          />
          <Input
            name="branch"
            label="Branch"
            placeholder="Computer Engineering…"
            value={values.branch}
            onChange={set("branch")}
            error={state.fieldErrors.branch}
            hint="Program or department."
          />
        </div>

        <div className="flex items-start gap-4">
          <Avatar src={values.image.trim() || undefined} name={values.name} size="lg" className="mt-7 shrink-0" />
          <div className="min-w-0 flex-1">
            <Input
              name="image"
              label="Avatar URL"
              type="url"
              inputMode="url"
              placeholder="https://…"
              value={values.image}
              onChange={set("image")}
              error={state.fieldErrors.image}
              hint={
                state.fieldErrors.image
                  ? undefined
                  : "Paste an image link to preview it. Leave empty to show your initials."
              }
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button type="submit" loading={pending} loadingLabel="Saving profile…">
            Save profile
          </Button>
          <span className={cn("text-sm text-site-muted", dirty ? "" : "sr-only")} aria-live="polite">
            {dirty ? "You have unsaved changes." : ""}
          </span>
        </div>
      </form>
    </section>
  );
}
