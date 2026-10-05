"use client";

import React, { useState, useEffect, type FormEvent, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Calendar,
  BookOpen,
  User,
  X,
  ArrowRight,
  Sparkles,
  MapPin,
  Clock,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SearchResult } from "@/lib/search";

const QUICK_SEARCH_SUGGESTIONS = [
  "Hackathon",
  "Quantum",
  "Workshop",
  "Chair",
  "Research",
  "Robotics",
  "Membership",
  "Coordinator",
];

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialQuery = searchParams.get("q") ?? "";
  const initialType = (searchParams.get("type") as "all" | "events" | "posts" | "members") || "all";

  const [query, setQuery] = useState(initialQuery);
  const [activeType, setActiveType] = useState<"all" | "events" | "posts" | "members">(initialType);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Sync state when URL params change
  useEffect(() => {
    const q = searchParams.get("q") ?? "";
    const t = (searchParams.get("type") as "all" | "events" | "posts" | "members") || "all";
    setQuery(q);
    setActiveType(t);
    if (q.trim()) {
      executeSearch(q.trim(), t);
    } else {
      setResults([]);
      setSearched(false);
    }
  }, [searchParams]);

  async function executeSearch(q: string, type: string) {
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);

    try {
      const typeParam = type !== "all" ? `&type=${encodeURIComponent(type)}` : "";
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}${typeParam}`);
      if (!res.ok) throw new Error("Search request failed");
      const data = await res.json();
      setResults(data.results ?? []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    const typeParam = activeType !== "all" ? `&type=${activeType}` : "";
    router.replace(`/search?q=${encodeURIComponent(query.trim())}${typeParam}`);
  }

  function handleQuickSearch(tag: string) {
    setQuery(tag);
    const typeParam = activeType !== "all" ? `&type=${activeType}` : "";
    router.replace(`/search?q=${encodeURIComponent(tag)}${typeParam}`);
  }

  function handleTypeFilter(t: "all" | "events" | "posts" | "members") {
    setActiveType(t);
    if (query.trim()) {
      const typeParam = t !== "all" ? `&type=${t}` : "";
      router.replace(`/search?q=${encodeURIComponent(query.trim())}${typeParam}`);
    }
  }

  function handleClear() {
    setQuery("");
    setResults([]);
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

  const eventCount = results.filter((r) => r.type === "event").length;
  const postCount = results.filter((r) => r.type === "post").length;
  const memberCount = results.filter((r) => r.type === "member").length;

  return (
    <div className="min-h-screen w-full bg-body">
      {/* Header section with brand backdrop */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-surface py-16 sm:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 90% 30%, rgba(0,98,155,0.7) 0%, transparent 45%), linear-gradient(135deg, transparent 60%, rgba(0,181,226,0.3) 100%)",
          }}
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-ieee-blue sm:text-sm">
            DISCOVERY &amp; ARCHIVES
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-ieee-navy sm:text-5xl lg:text-6xl">
            Search IEEE NCIT
          </h1>
          <div className="mx-auto my-6 h-1 w-20 rounded bg-ieee-blue" />
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Search our branch catalog for upcoming technical workshops, hackathons, research articles, and student leadership profiles.
          </p>

          {/* Search Bar Input Form */}
          <form onSubmit={handleFormSubmit} className="mt-8 flex items-center justify-center">
            <div className="relative w-full max-w-2xl">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                <Search className="h-5 w-5" />
              </div>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events, articles, officers..."
                className="w-full rounded-2xl border-2 border-stone-300 bg-white py-3.5 pl-12 pr-28 text-base text-ieee-navy placeholder:text-slate-500 shadow-sm transition-all focus:border-ieee-blue focus:outline-none focus:ring-4 focus:ring-ieee-cyan/20"
                autoFocus
              />
              <div className="absolute inset-y-0 right-2 flex items-center gap-1.5">
                {query ? (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                    aria-label="Clear search input"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
                <Button
                  type="submit"
                  size="sm"
                  variant="primary"
                  loading={loading}
                  className="rounded-xl px-4 py-2"
                >
                  Search
                </Button>
              </div>
            </div>
          </form>

          {/* Quick Suggestions */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
              Suggestions:
            </span>
            {QUICK_SEARCH_SUGGESTIONS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleQuickSearch(tag)}
                className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-xs transition-colors hover:border-ieee-blue hover:bg-brand-50 hover:text-ieee-blue"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Results Container */}
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Filter Pills if searched or having query */}
        {searched && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleTypeFilter("all")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  activeType === "all"
                    ? "bg-ieee-blue text-white shadow-xs"
                    : "border border-stone-200 bg-white text-slate-600 hover:border-ieee-blue hover:text-ieee-navy"
                }`}
              >
                All ({results.length})
              </button>
              <button
                type="button"
                onClick={() => handleTypeFilter("events")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  activeType === "events"
                    ? "bg-ieee-blue text-white shadow-xs"
                    : "border border-stone-200 bg-white text-slate-600 hover:border-ieee-blue hover:text-ieee-navy"
                }`}
              >
                Events ({eventCount})
              </button>
              <button
                type="button"
                onClick={() => handleTypeFilter("posts")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  activeType === "posts"
                    ? "bg-ieee-blue text-white shadow-xs"
                    : "border border-stone-200 bg-white text-slate-600 hover:border-ieee-blue hover:text-ieee-navy"
                }`}
              >
                Articles ({postCount})
              </button>
              <button
                type="button"
                onClick={() => handleTypeFilter("members")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  activeType === "members"
                    ? "bg-ieee-blue text-white shadow-xs"
                    : "border border-stone-200 bg-white text-slate-600 hover:border-ieee-blue hover:text-ieee-navy"
                }`}
              >
                Team ({memberCount})
              </button>
            </div>

            <p className="font-mono text-xs font-semibold text-slate-500">
              Showing {displayedResults.length} matching result{displayedResults.length !== 1 ? "s" : ""}
            </p>
          </div>
        )}

        {/* Empty State when searched with no results */}
        {searched && !loading && displayedResults.length === 0 && (
          <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Search className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-ieee-navy">
              No results found
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              We couldn&apos;t find anything matching &ldquo;<span className="font-semibold text-ieee-navy">{query}</span>&rdquo;. Check your spelling or try broader keywords.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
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
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs hover:border-ieee-blue/40 transition-colors">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-ieee-blue">
                <Calendar className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ieee-navy">
                Events &amp; Hackathons
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Explore IEEEXtreme marathons, AI workshops, and university bootcamps.
              </p>
              <Link
                href="/events"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-ieee-blue hover:text-ieee-navy"
              >
                <span>View calendar</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs hover:border-ieee-blue/40 transition-colors">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-ieee-blue">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ieee-navy">
                Technical Articles
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Read peer insights on quantum algorithms, robotics, and cloud engineering.
              </p>
              <Link
                href="/blog"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-ieee-blue hover:text-ieee-navy"
              >
                <span>Browse articles</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs hover:border-ieee-blue/40 transition-colors">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-ieee-blue">
                <User className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ieee-navy">
                Branch Leadership
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Meet student chairs, advisors, and executive committee coordinators.
              </p>
              <Link
                href="/team"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-ieee-blue hover:text-ieee-navy"
              >
                <span>Meet the team</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {/* Results List */}
        {displayedResults.length > 0 && (
          <div className="space-y-4">
            {displayedResults.map((item) => (
              <Link
                key={`${item.type}-${item.id}`}
                href={item.url}
                className="group block rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-ieee-blue/50 hover:shadow-md"
              >
                <div className="flex items-start gap-4 sm:gap-5">
                  {/* Thumbnail / Avatar */}
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-stone-100 bg-slate-100 sm:h-24 sm:w-24">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : item.type === "event" ? (
                      <div className="flex h-full w-full items-center justify-center bg-brand-50 text-ieee-blue">
                        <Calendar className="h-8 w-8" />
                      </div>
                    ) : item.type === "post" ? (
                      <div className="flex h-full w-full items-center justify-center bg-brand-50 text-ieee-blue">
                        <BookOpen className="h-8 w-8" />
                      </div>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-50 to-brand-100 font-display text-2xl font-bold text-ieee-blue">
                        {item.title.charAt(0)}
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-bold uppercase tracking-wider ${
                          item.type === "event"
                            ? "bg-brand-50 text-brand-700"
                            : item.type === "post"
                            ? "bg-cyan-50 text-cyan-800"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {item.badge || item.type}
                      </span>
                      {item.date ? (
                        <span className="font-mono text-xs text-slate-500">
                          {new Date(item.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      ) : null}
                    </div>

                    <h2 className="font-display text-lg font-bold text-ieee-navy transition-colors group-hover:text-ieee-blue sm:text-xl">
                      {item.title}
                    </h2>

                    <p className="line-clamp-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>

                    <div className="pt-1 flex items-center gap-1.5 text-xs font-bold text-ieee-blue group-hover:underline">
                      <span>View {item.type === "event" ? "event details" : item.type === "post" ? "full article" : "profile"}</span>
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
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
