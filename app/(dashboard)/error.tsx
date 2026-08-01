"use client";

import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4 p-2">
      <Banner status="error" title="Dashboard error" description={error.message} />
      <Button onClick={reset} variant="danger">
        Retry
      </Button>
    </div>
  );
}
