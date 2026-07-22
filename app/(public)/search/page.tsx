"use client";

import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type SearchResult = {
  type: string;
  id: number;
  title: string;
  description: string;
  url: string;
  image?: string | null;
};

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
      const data = await res.json();
      setResults(data.results ?? []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="mb-2 text-3xl font-bold text-gray-900">Search</h1>
      <p className="mb-8 text-gray-600">Search events, blog posts, and members.</p>

      <form onSubmit={handleSubmit} className="mb-8 flex gap-3">
        <div className="flex-1">
          <Input
            name="q"
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Button type="submit" loading={loading}>
          Search
        </Button>
      </form>

      {searched && !loading && results.length === 0 && (
        <p className="py-12 text-center text-gray-500">
          No results found for &ldquo;{query}&rdquo;.
        </p>
      )}

      {results.length > 0 && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            Found {results.length} result{results.length !== 1 ? "s" : ""} for &ldquo;{query}&rdquo;
          </p>
          {results.map((item) => (
            <a key={`${item.type}-${item.id}`} href={item.url}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="flex items-start gap-4 py-4">
                  {item.image && (
                    <img src={item.image} alt="" className="h-16 w-16 flex-shrink-0 rounded-lg object-cover" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-primary-500">
                      {item.type}
                    </p>
                    <h3 className="truncate text-lg font-semibold text-gray-900">{item.title}</h3>
                    <p className="line-clamp-2 text-sm text-gray-600">{item.description}</p>
                  </div>
                </CardContent>
              </Card>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
