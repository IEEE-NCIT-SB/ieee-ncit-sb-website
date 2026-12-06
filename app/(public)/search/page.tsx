"use client";

import React, { useState, useEffect, useRef, useCallback, type FormEvent, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Calendar,
  BookOpen,
  User,
  X,
  ArrowRight,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageIntro } from "@/components/marketing/page-intro";
import { useTrack } from "@/lib/analytics";
import { resolveSite } from "@/lib/tenant/resolve";
import { getPagesContent } from "@/lib/site-content";
import type { SearchResult } from "@/lib/search";

const PAGE_SIZE = 10;

function readSearchType(value: string | null): "all" | "events" | "posts" | "members" {
  return value === "events" || value === "posts" || value === "members" ? value : "all";
}

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialQuery = searchParams.get("q") ?? "";
  const initialType = readSearchType(searchParams.get("type"));

  const [query, setQuery] = useState(initialQuery);
  const [activeType, setActiveType] = useState<"all" | "events" | "posts" | "members">(initialType);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const requestId = useRef(0);
  const track = useTrack();

  const executeSearch = useCallback(
    async (q: string, type: string, nextOffset = 0) => {
      if (!q.trim()) return;
      const request = ++requestId.current;
      setLoading(true);
      setSearchError(false);
      setSearched(true);

      try {
        const params = new URLSearchParams({ q, limit: String(PAGE_SIZE), offset: String(nextOffset) });
        if (type !== "all") params.set("type", type);
        const res = await fetch(`/api/search?${params.toString()}`);
        const data = await res.json();
        if (!res.ok || data.error) throw new Error("Search request failed");
        if (request !== requestId.current) return;
        setResults(Array.isArray(data.results) ? data.results : []);
        const totalCount = Number.isFinite(data.total) ? Number(data.total) : 0;
        setTotal(totalCount);
        // Privacy: length + count only — never the raw search term.
        track({ name: "search_query", props: { query_length: q.trim().length, results_count: totalCount } });
      } catch {
        if (request !== requestId.current) return;
        setResults([]);
        setTotal(0);
        setSearchError(true);
      } finally {
        if (request === requestId.current) setLoading(false);
      }
    },
    [track],
  );

  // Sync state when URL params change
  useEffect(() => {
    const q = searchParams.get("q") ?? "";
    const t = readSearchType(searchParams.get("type"));
    const requestedOffset = Number(searchParams.get("offset") ?? "0");
    const nextOffset = Number.isInteger(requestedOffset) && requestedOffset >= 0 && requestedOffset <= 5000
      ? requestedOffset
      : 0;
    setQuery(q);
    setActiveType(t);
    setOffset(nextOffset);
    if (q.trim()) {
      executeSearch(q.trim(), t, nextOffset);
    } else {
      requestId.current += 1;
      setResults([]);
      setTotal(0);
      setSearchError(false);
      setSearched(false);
    }
  }, [searchParams, executeSearch]);

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    const params = new URLSearchParams({ q: query.trim() });
    if (activeType !== "all") params.set("type", activeType);
    router.replace(`/search?${params.toString()}`);
  }

  function handleQuickSearch(tag: string) {
    setQuery(tag);
    const params = new URLSearchParams({ q: tag });
    if (activeType !== "all") params.set("type", activeType);
    router.replace(`/search?${params.toString()}`);
  }

  function handleTypeFilter(t: "all" | "events" | "posts" | "members") {
    setActiveType(t);
    if (query.trim()) {
      const params = new URLSearchParams({ q: query.trim() });
      if (t !== "all") params.set("type", t);
      router.replace(`/search?${params.toString()}`);
    }
  }

  function handleClear() {
    requestId.current += 1;
    setQuery("");
    setResults([]);
    setTotal(0);
    setSearchError(false);
    setOffset(0);
    setSearched(false);
    router.replace("/search");
  }

  // Filter client-side if "all" was fetched or show filtered results
  const displayedResults =
    activeType === "all"
      ? results
      : results.filter((r) => {
          if (activeType === "events") return r.type === "event";
          if (activeType === "posts") return r.type === "post";
          if (activeType === "members") return r.type === "member";
          return true;
        });

  function changePage(nextOffset: number) {
    const params = new URLSearchParams({ q: query.trim() });
    if (activeType !== "all") params.set("type", activeType);
    if (nextOffset > 0) params.set("offset", String(nextOffset));
    router.replace(`/search?${params.toString()}`);
  }

  const searchContent = getPagesContent(resolveSite()).search;

  return (
    <div className="min-h-screen w-full bg-body">
      <PageIntro
        eyebrow={searchContent.intro.eyebrow}
        title={searchContent.intro.title}
        description={searchContent.intro.description}
      >
        <form onSubmit={handleFormSubmit} className="flex max-w-2xl flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="site-search" className="sr-only">
              Search events, articles, and officers
            </label>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-site-muted" />
            <input
              id="site-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              maxLength={100}
              placeholder="Events, articles, officers..."
              className="h-12 w-full rounded-md border border-site-line bg-site-canvas pl-11 pr-10 text-base text-site-ink placeholder:text-site-muted focus:border-site-brand focus:outline-none focus:ring-2 focus:ring-site-accent/30"
            />
            {query ? (
              <button
                type="button"
                onClick={handleClear}
                className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-site-muted hover:bg-site-tint hover:text-site-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-accent"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
          <Button type="submit" size="lg" variant="primary" loading={loading} className="shrink-0">
            Search
          </Button>
        </form>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-sm font-semibold text-site-muted">Popular searches</span>
          {searchContent.suggestions.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => handleQuickSearch(tag)}
              className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-site-brand underline decoration-site-line underline-offset-4 hover:decoration-site-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-accent"
            >
              {tag}
            </button>
          ))}
        </div>
      </PageIntro>

      {/* Main Results Container */}
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Filter Pills if searched or having query */}
        {searched && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-site-line pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleTypeFilter("all")}
                aria-pressed={activeType === "all"}
                className={`min-h-11 cursor-pointer border-b-2 px-2 pb-2 text-sm font-semibold transition-colors ${
                  activeType === "all"
                    ? "border-site-brand text-site-ink"
                    : "border-transparent text-site-muted hover:text-site-ink"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => handleTypeFilter("events")}
                aria-pressed={activeType === "events"}
                className={`min-h-11 cursor-pointer border-b-2 px-2 pb-2 text-sm font-semibold transition-colors ${
                  activeType === "events"
                    ? "border-site-brand text-site-ink"
                    : "border-transparent text-site-muted hover:text-site-ink"
                }`}
              >
                Events
              </button>
              <button
                type="button"
                onClick={() => handleTypeFilter("posts")}
                aria-pressed={activeType === "posts"}
                className={`min-h-11 cursor-pointer border-b-2 px-2 pb-2 text-sm font-semibold transition-colors ${
                  activeType === "posts"
                    ? "border-site-brand text-site-ink"
                    : "border-transparent text-site-muted hover:text-site-ink"
                }`}
              >
                Articles
              </button>
              <button
                type="button"
                onClick={() => handleTypeFilter("members")}
                aria-pressed={activeType === "members"}
                className={`min-h-11 cursor-pointer border-b-2 px-2 pb-2 text-sm font-semibold transition-colors ${
                  activeType === "members"
                    ? "border-site-brand text-site-ink"
                    : "border-transparent text-site-muted hover:text-site-ink"
                }`}
              >
                Team
              </button>
            </div>

            <p className="text-sm text-site-muted" aria-live="polite">
              {total === 0
                ? "No matching results"
                : `Showing ${offset + 1}–${offset + displayedResults.length} of ${total} results`}
            </p>
          </div>
        )}

        {/* Empty State when searched with no results */}
        {searched && searchError && !loading && (
          <div role="alert" className="border-y border-status-danger-line py-10">
            <h2 className="font-display text-xl font-bold text-site-ink">Search is temporarily unavailable</h2>
            <p className="mt-2 max-w-2xl text-base text-site-muted">
              Your search was not completed. Try again in a moment.
            </p>
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => executeSearch(query.trim(), activeType, offset)}
            >
              Try search again
            </Button>
          </div>
        )}

        {searched && !searchError && !loading && displayedResults.length === 0 && (
          <div className="border-y border-site-line py-10">
            <Search aria-hidden="true" className="mb-3 h-7 w-7 text-site-brand" />
            <h2 className="font-display text-xl font-bold text-site-ink">
              No results found
            </h2>
            <p className="mt-2 max-w-2xl text-base text-site-muted">
              We couldn&apos;t find anything matching &ldquo;<span className="font-semibold text-ieee-navy">{query}</span>&rdquo;. Check your spelling or try broader keywords.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button variant="outline" size="sm" onClick={handleClear}>
                Reset Search
              </Button>
              <Button href="/events" variant="primary" size="sm">
                Browse All Events
              </Button>
            </div>
          </div>
        )}

        {/* Pre-Search State */}
        {!searched && (
          <div className="grid divide-y divide-site-line border-y border-site-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            <article className="py-5 sm:px-5 sm:first:pl-0">
              <div className="flex items-center gap-2.5 text-site-brand">
                <Calendar aria-hidden="true" className="h-5 w-5" />
                <h2 className="font-display text-lg font-bold text-site-ink">Events and workshops</h2>
              </div>
              <p className="mt-2 text-base text-site-muted">Browse upcoming events and past branch activities.</p>
              <Link href="/events" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-site-brand hover:underline">
                Browse events <ArrowRight className="h-4 w-4" />
              </Link>
            </article>

            <article className="py-5 sm:px-5">
              <div className="flex items-center gap-2.5 text-site-brand">
                <BookOpen aria-hidden="true" className="h-5 w-5" />
                <h2 className="font-display text-lg font-bold text-site-ink">Articles</h2>
              </div>
              <p className="mt-2 text-base text-site-muted">Read articles and project reports published by the branch.</p>
              <Link href="/blog" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-site-brand hover:underline">
                Browse articles <ArrowRight className="h-4 w-4" />
              </Link>
            </article>

            <article className="py-5 sm:px-5 sm:last:pr-0">
              <div className="flex items-center gap-2.5 text-site-brand">
                <User aria-hidden="true" className="h-5 w-5" />
                <h2 className="font-display text-lg font-bold text-site-ink">Branch team</h2>
              </div>
              <p className="mt-2 text-base text-site-muted">Find current officers and branch coordinators.</p>
              <Link href="/team" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-site-brand hover:underline">
                Meet the team <ArrowRight className="h-4 w-4" />
              </Link>
            </article>

            <article className="py-5 sm:px-5 lg:pr-0">
              <div className="flex items-center gap-2.5 text-site-brand">
                <GraduationCap aria-hidden="true" className="h-5 w-5" />
                <h2 className="font-display text-lg font-bold text-site-ink">IEEE membership</h2>
              </div>
              <p className="mt-2 text-base text-site-muted">Check student membership steps, eligibility, and current dues.</p>
              <Link href="/membership" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-site-brand hover:underline">
                Membership guide <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          </div>
        )}

        {/* Results List */}
        {displayedResults.length > 0 && (
          <div className="divide-y divide-site-line border-y border-site-line">
            {displayedResults.map((item) => (
              <Link
                key={`${item.type}-${item.id}`}
                href={item.url}
                className="group block py-5 transition-colors hover:bg-site-tint/40 sm:py-6"
              >
                <div className="flex items-start gap-4 sm:gap-5">
                  {/* Thumbnail / Avatar */}
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-site-tint sm:h-20 sm:w-20">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : item.type === "event" ? (
                      <div className="flex h-full w-full items-center justify-center text-site-brand">
                        <Calendar className="h-8 w-8" />
                      </div>
                    ) : item.type === "post" || item.type === "page" ? (
                      <div className="flex h-full w-full items-center justify-center text-site-brand">
                        <BookOpen className="h-8 w-8" />
                      </div>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-site-muted">
                        <User className="h-7 w-7" />
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-site-brand">
                      <span>{item.badge || item.type}</span>
                      {item.date ? (
                        <span className="text-sm font-normal text-site-muted">
                          {new Date(item.date).toLocaleDateString("en-US", {
                            timeZone: "Asia/Kathmandu",
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      ) : null}
                    </div>

                    <h2 className="font-display text-lg font-bold text-site-ink transition-colors group-hover:text-site-brand sm:text-xl">
                      {item.title}
                    </h2>

                    <p className="line-clamp-2 text-base leading-relaxed text-site-muted">
                      {item.description}
                    </p>

                    <div className="pt-1 flex items-center gap-1.5 text-sm font-semibold text-site-brand group-hover:underline">
                      <span>
                        {item.type === "event"
                          ? "View event details"
                          : item.type === "post"
                            ? "Read article"
                            : item.type === "page"
                              ? "Open guide"
                              : "View team section"}
                      </span>
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {displayedResults.length > 0 && total > PAGE_SIZE ? (
          <nav aria-label="Search result pages" className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-site-line pt-4">
            <Button
              variant="outline"
              disabled={offset === 0 || loading}
              onClick={() => changePage(Math.max(offset - PAGE_SIZE, 0))}
            >
              Previous results
            </Button>
            <span className="text-sm text-site-muted">
              Page {Math.floor(offset / PAGE_SIZE) + 1} of {Math.ceil(total / PAGE_SIZE)}
            </span>
            <Button
              variant="outline"
              disabled={offset + displayedResults.length >= total || loading}
              onClick={() => changePage(offset + PAGE_SIZE)}
            >
              Next results
            </Button>
          </nav>
        ) : null}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-ieee-blue border-t-transparent" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
