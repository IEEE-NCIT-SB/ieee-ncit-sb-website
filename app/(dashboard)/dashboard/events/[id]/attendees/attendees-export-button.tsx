"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDashboardFeedback } from "@/components/dashboard";
import { exportEventAttendeesCsv } from "@/lib/actions/registration";

export function AttendeesExportButton({
  eventId,
  eventSlug,
  disabled = false,
}: {
  eventId: number;
  eventSlug: string;
  disabled?: boolean;
}) {
  const { notify } = useDashboardFeedback();
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    if (exporting || disabled) return;
    setExporting(true);
    try {
      const csv = await exportEventAttendeesCsv(eventId);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `event-${eventSlug}-attendees.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      notify({
        variant: "success",
        title: "CSV downloaded",
        message: "The attendee roster has been exported.",
      });
    } catch {
      notify({
        variant: "error",
        title: "Export failed",
        message: "Could not export attendees. Refresh and try again.",
      });
    } finally {
      setExporting(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={disabled || exporting}
      loading={exporting}
      loadingLabel="Exporting…"
      onClick={handleExport}
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      Export CSV
    </Button>
  );
}
