import { Panel } from "@/components/dashboard";

export default function DashboardLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading admin page</span>
      <div className="space-y-3">
        <div className="h-9 w-48 animate-pulse rounded-lg bg-site-line" />
        <div className="h-5 w-full max-w-xl animate-pulse rounded bg-site-line" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <Panel key={item} className="h-32 animate-pulse bg-site-tint">
            <div className="h-full" />
          </Panel>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {[0, 1].map((item) => (
          <Panel key={item} className="h-72 animate-pulse bg-site-tint">
            <div className="h-full" />
          </Panel>
        ))}
      </div>
    </div>
  );
}
