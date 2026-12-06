import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-site-canvas px-4 py-16 text-site-ink">
      <div className="mx-auto max-w-xl rounded-2xl border border-site-line bg-white p-8 text-center shadow-xs sm:p-10">
        <span className="inline-flex items-center rounded-md border border-ieee-blue/20 bg-brand-50 px-2.5 py-1 font-mono text-xs font-bold text-ieee-blue">
          Error 404
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-ieee-navy sm:text-4xl">
          Page not found
        </h1>
        <p className="mt-3 text-base leading-relaxed text-site-muted">
          The page you requested could not be found. It may have been moved, renamed, or unpublished.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button href="/" variant="primary">
            Back to home
          </Button>
          <Button href="/events" variant="outline">
            Browse events
          </Button>
          <Button href="/search" variant="ghost">
            Search site
          </Button>
        </div>
      </div>
    </main>
  );
}
