"use client";

/**
 * Client boundary for server-rendered pages that need to emit a single
 * analytics event on mount. Renders nothing.
 *
 * The event detail page is a server component, so `track()` must run in a
 * client effect — calling it during SSR would attempt a server-side request to
 * the analytics host. This component is the minimal, reusable bridge.
 */

import { useEffect } from "react";
import { useTrack } from "@/lib/analytics";

export function EventViewTracker({ slug }: { slug: string }) {
  const track = useTrack();

  useEffect(() => {
    track({ name: "event_detail_view", props: { slug } });
  }, [track, slug]);

  return null;
}
