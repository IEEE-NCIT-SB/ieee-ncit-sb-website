"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@/components/ui/button";
import { useTrack } from "@/lib/analytics";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const track = useTrack();
  const pathname = usePathname();

  useEffect(() => {
    const path = pathname || "unknown";
    track({ name: "not_found", props: { path } });
    track({ name: "og_missing", props: { path } });
  }, [track, pathname]);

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
