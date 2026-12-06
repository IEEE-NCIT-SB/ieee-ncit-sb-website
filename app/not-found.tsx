import { Button } from "@/components/ui/button";
import { resolveSite } from "@/lib/tenant/resolve";

export default function NotFound() {
  const site = resolveSite();

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-site-canvas px-4 py-16 text-site-ink">
      <div className="mx-auto max-w-xl border-y border-site-line py-10 text-center sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-site-brand">
          404 · {site.identity.shortName}
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ieee-navy sm:text-4xl">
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
