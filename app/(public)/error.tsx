"use client";

import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24">
      <Banner
        status="error"
        title="Something went wrong"
        description={error.message || "An unexpected error occurred."}
      />
      <div className="mt-6 flex justify-center">
        <Button onClick={reset} variant="primary">
          Try again
        </Button>
      </div>
    </div>
  );
}
