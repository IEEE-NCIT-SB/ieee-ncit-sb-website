"use client";

import { Button } from "@/components/ui/button";
import { FeedbackAlert, PageHeader } from "@/components/dashboard";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="This page hit a problem"
        description="The admin screen could not finish loading. Your last action may not have been saved."
      />
      <FeedbackAlert
        variant="error"
        title="Try loading the page again"
        message="If the problem continues, return to the overview and contact your site administrator."
      />
      <div className="flex flex-wrap gap-3">
        <Button onClick={reset}>Try Again</Button>
        <Button href="/dashboard" variant="outline">Back to Overview</Button>
      </div>
      {error.digest ? (
        <p className="text-sm text-site-muted">
          Reference: <code className="font-mono text-ieee-navy">{error.digest}</code>
        </p>
      ) : null}
    </div>
  );
}
