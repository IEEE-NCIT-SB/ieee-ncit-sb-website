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
import { Kbd } from "@/components/ui/kbd";
import { Skeleton } from "@/components/ui/skeleton";
import { PageIntro } from "@/components/marketing/page-intro";
import { useTrack } from "@/lib/analytics";
import { resolveSite } from "@/lib/tenant/resolve";
import { getPagesContent } from "@/lib/site-content";
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";
import type { SearchCounts, SearchResult } from "@/lib/search";

const RECENT_KEY = "ieee-ncit:recent-searches";
const RECENT_LIMIT = 5;

function readRecentSearches(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string").slice(0, RECENT_LIMIT)
      : [];
  } catch {
    return [];
  }
}

function rememberSearch(term: string): string[] {
  const clean = term.trim();
  if (!clean) return [];
  const next = [clean, ...readRecentSearches().filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, RECENT_LIMIT);
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // Private mode / storage full: recent searches are a convenience, not a requirement.
  }
  return next;
}

/** Marks query terms inside result text so matches are scannable at a glance. */
function Highlight({ text, query }: { text: string; query: string }) {
  const terms = query.trim().toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 1);
  if (terms.length === 0) return <>{text}</>;
  const pattern = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, i) =>
        terms.includes(part.toLowerCase()) ? (
          <mark key={i} className="rounded-sm bg-site-accent-tint px-0.5 text-inherit">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

const PAGE_SIZE = 10;

function ResultCard({ item, query }: { item: SearchResult; query: string }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <Link href={item.url} className={cn(ui.interactiveCard, "group block p-4 sm:p-5")}>
      <div className="flex items-start gap-4 sm:gap-5">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-site-tint sm:h-20 sm:w-20" aria-hidden="true">
          {item.image && !imageFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image}
              alt=""
              width={80}
              height={80}
              loading="lazy"
              onError={() => setImageFailed(true)}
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

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-site-brand">
            <span>{item.badge || item.type}</span>
            {item.date ? (
              <span className={cn("text-sm font-normal text-site-muted", ui.tabular)}>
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
            <Highlight text={item.title} query={query} />
          </h2>

          <p className="line-clamp-2 text-base leading-relaxed text-site-muted">
            <Highlight text={item.description} query={query} />
          </p>

          <div className="flex items-center gap-1.5 pt-1 text-sm font-semibold text-site-brand group-hover:underline">
            <span>
              {item.type === "event"
                ? "View event details"
                : item.type === "post"
                  ? "Read article"
                  : item.type === "page"
                    ? "Open guide"
                    : "View team section"}
            </span>
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </div>
        </div>
      </div>
    </Link>
  );
}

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
  const [counts, setCounts] = useState<SearchCounts>({ events: 0, posts: 0, members: 0, pages: 0 });
  const [offset, setOffset] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const requestId = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const track = useTrack();

  // Recent searches live only in this browser (localStorage), never sent anywhere.
  useEffect(() => {
    setRecent(readRecentSearches());
  }, []);

  // Keyboard entry points: "/" or Cmd/Ctrl+K focus the box; ?focus=1 (used by
  // the header shortcut) focuses on arrival. Typing in another field wins.
  useEffect(() => {
    if (searchParams.get("focus") === "1") inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const inField =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;
      const shortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (inField && !shortcut) return;
      if (shortcut || (!inField && event.key === "/")) {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchParams]);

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
        setCounts({
          events: Number(data.counts?.events) || 0,
          posts: Number(data.counts?.posts) || 0,
          members: Number(data.counts?.members) || 0,
          pages: Number(data.counts?.pages) || 0,
        });
        if (nextOffset === 0) setRecent(rememberSearch(q));
        // Privacy: length + count only — never the raw search term.
        track({ name: "search_query", props: { query_length: q.trim().length, results_count: totalCount } });
      } catch {
        if (request !== requestId.current) return;
        setResults([]);
        setTotal(0);
        setCounts({ events: 0, posts: 0, members: 0, pages: 0 });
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
    setCounts({ events: 0, posts: 0, members: 0, pages: 0 });
    setSearchError(false);
    setOffset(0);
    setSearched(false);
    router.replace("/search");
    inputRef.current?.focus();
  }

  function handleClearRecent() {
    setRecent([]);
    try {
      window.localStorage.removeItem(RECENT_KEY);
    } catch {
      // Storage unavailable: the in-memory list is already cleared.
    }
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
  // Highlight what was actually submitted, not half-typed input.
  const committedQuery = searchParams.get("q") ?? "";

  return (
    <div className="min-h-screen w-full bg-body">
      <PageIntro
        eyebrow={searchContent.intro.eyebrow}
        title={searchContent.intro.title}
        description={searchContent.intro.description}
      >
        <form onSubmit={handleFormSubmit} className="flex max-w-2xl flex-col gap-2.5 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="site-search" className="sr-only">
              Search events, articles, and officers
            </label>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-site-muted" />
            <input
              ref={inputRef}
              id="site-search"
              type="search"
              value={query}
              spellCheck={false}
              autoComplete="off"
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query) handleClear();
              }}
              maxLength={100}
              placeholder="Events, articles, officers…"
              aria-describedby="site-search-hint"
              className="h-12 w-full rounded-lg border border-site-ink/25 bg-white pl-11 pr-12 text-base text-site-ink shadow-xs transition-colors placeholder:text-site-muted hover:border-site-ink/40 focus:border-ieee-blue focus:outline-none focus:ring-2 focus:ring-ieee-cyan/35"
            />
            {query ? (
              <button
                type="button"
                onClick={handleClear}
                className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-site-muted hover:bg-site-tint hover:text-site-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
          <Button type="submit" size="lg" variant="primary" loading={loading} className="w-full shrink-0 sm:w-auto">
            Search
          </Button>
        </form>
        <p id="site-search-hint" className="mt-3 hidden items-center gap-1.5 text-sm text-site-muted sm:flex">
          Press <Kbd>/</Kbd> anywhere, or <Kbd>⌘ K</Kbd> (Ctrl+K on Windows), to jump back to search.{" "}
          <Kbd>Esc</Kbd> clears.
        </p>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <span className="text-sm font-semibold text-site-muted">Popular searches</span>
          <div className="flex flex-wrap items-center gap-2">
            {searchContent.suggestions.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleQuickSearch(tag)}
                className={ui.chip}
              >
                <Search className="h-3.5 w-3.5 shrink-0 text-ieee-blue/75" aria-hidden="true" />
                <span>{tag}</span>
              </button>
            ))}
          </div>
        </div>
      </PageIntro>

      {/* Main Results Container */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {/* Filter Pills if searched or having query */}
        {searched && (
          <div className="mb-8 flex max-w-4xl flex-col gap-3 rounded-2xl border border-site-line bg-site-tint/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleTypeFilter("all")}
                aria-pressed={activeType === "all"}
                className={activeType === "all" ? ui.filterTabActive : ui.filterTab}
              >
                All <span className={cn(ui.tabular, "ml-1")}>({total})</span>
              </button>
              <button
                type="button"
                onClick={() => handleTypeFilter("events")}
                aria-pressed={activeType === "events"}
                className={activeType === "events" ? ui.filterTabActive : ui.filterTab}
              >
                Events <span className={cn(ui.tabular, "ml-1")}>({counts.events})</span>
              </button>
              <button
                type="button"
                onClick={() => handleTypeFilter("posts")}
                aria-pressed={activeType === "posts"}
                className={activeType === "posts" ? ui.filterTabActive : ui.filterTab}
              >
                Articles <span className={cn(ui.tabular, "ml-1")}>({counts.posts})</span>
              </button>
              <button
                type="button"
                onClick={() => handleTypeFilter("members")}
                aria-pressed={activeType === "members"}
                className={activeType === "members" ? ui.filterTabActive : ui.filterTab}
              >
                Team <span className={cn(ui.tabular, "ml-1")}>({counts.members})</span>
              </button>
            </div>

            <p className="text-sm font-medium text-site-muted" aria-live="polite">
              {total === 0
                ? "No matching results"
                : `Showing ${offset + 1}–${offset + displayedResults.length} of ${total} results`}
            </p>
          </div>
        )}

        {/* Empty State when searched with no results */}
        {searched && searchError && !loading && (
          <div role="alert" className="max-w-4xl border-y border-status-danger-line py-10">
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
          <div className="max-w-4xl border-y border-site-line py-10">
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

        {/* Loading skeleton — reserves the result shape while fetching. */}
        {searched && loading && (
          <div aria-busy="true" className="max-w-4xl space-y-3.5">
            <span className="sr-only">Searching…</span>
            {[0, 1, 2].map((i) => (
              <div key={i} className={cn(ui.interactiveCard, "flex items-start gap-4 p-4 sm:gap-5 sm:p-5")} aria-hidden="true">
                <Skeleton className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" />
                <div className="min-w-0 flex-1 space-y-2.5">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pre-Search State */}
        {!searched && recent.length > 0 && (
          <div className="mb-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <span className="text-sm font-semibold text-site-muted">Recent searches</span>
            <div className="flex flex-wrap items-center gap-2">
              {recent.map((term) => (
                <button key={term} type="button" onClick={() => handleQuickSearch(term)} className={ui.chip}>
                  <Search className="h-3.5 w-3.5 shrink-0 text-ieee-blue/75" aria-hidden="true" />
                  <span>{term}</span>
                </button>
              ))}
              <Button variant="ghost" size="sm" onClick={handleClearRecent}>
                Clear recent
              </Button>
            </div>
          </div>
        )}
        {!searched && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/events" className={cn(ui.interactiveCard, "group flex flex-col justify-between p-5")}>
              <div>
                <div className="flex items-center gap-2.5 text-ieee-blue">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-ieee-blue">
                    <Calendar aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-lg font-bold text-site-ink group-hover:text-ieee-blue">
                    Events and workshops
                  </h2>
                </div>
                <p className="mt-3 text-base text-site-muted">Browse upcoming events and past branch activities.</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ieee-blue group-hover:underline">
                Browse events <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>

            <Link href="/blog" className={cn(ui.interactiveCard, "group flex flex-col justify-between p-5")}>
              <div>
                <div className="flex items-center gap-2.5 text-ieee-blue">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-ieee-blue">
                    <BookOpen aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-lg font-bold text-site-ink group-hover:text-ieee-blue">
                    Articles
                  </h2>
                </div>
                <p className="mt-3 text-base text-site-muted">Read articles and project reports published by the branch.</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ieee-blue group-hover:underline">
                Browse articles <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>

            <Link href="/team" className={cn(ui.interactiveCard, "group flex flex-col justify-between p-5")}>
              <div>
                <div className="flex items-center gap-2.5 text-ieee-blue">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-ieee-blue">
                    <User aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-lg font-bold text-site-ink group-hover:text-ieee-blue">
                    Branch team
                  </h2>
                </div>
                <p className="mt-3 text-base text-site-muted">Find current officers and branch coordinators.</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ieee-blue group-hover:underline">
                Meet the team <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>

            <Link href="/membership" className={cn(ui.interactiveCard, "group flex flex-col justify-between p-5")}>
              <div>
                <div className="flex items-center gap-2.5 text-ieee-blue">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-ieee-blue">
                    <GraduationCap aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-lg font-bold text-site-ink group-hover:text-ieee-blue">
                    IEEE membership
                  </h2>
                </div>
                <p className="mt-3 text-base text-site-muted">Check student membership steps, eligibility, and current dues.</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ieee-blue group-hover:underline">
                Membership guide <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          </div>
        )}

        {/* Results List */}
        {!loading && displayedResults.length > 0 && (
          <div className="max-w-4xl space-y-3.5">
            {displayedResults.map((item) => (
              <ResultCard key={`${item.type}-${item.id}`} item={item} query={committedQuery} />
            ))}
          </div>
        )}

        {!loading && displayedResults.length > 0 && total > PAGE_SIZE ? (
          <nav aria-label="Search result pages" className="mt-6 flex max-w-4xl flex-wrap items-center justify-between gap-3 border-t border-site-line pt-4">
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
