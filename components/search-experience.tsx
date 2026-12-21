"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { MovieCardItem, PersonSearchItem, SearchType } from "@/src/types/movie";

type SearchItem = MovieCardItem | PersonSearchItem;
type SearchResponse = { results?: SearchItem[]; error?: string };

function isPerson(item: SearchItem): item is PersonSearchItem {
  return "knownFor" in item;
}

export function SearchExperience() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<SearchType>("movie");
  const [results, setResults] = useState<SearchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const normalizedQuery = query.trim();
    if (normalizedQuery.length < 2) {
      setResults([]);
      setLoading(false);
      setError("");
      setSearched(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ q: normalizedQuery, type });
        const response = await fetch(`/api/search?${params}`, { signal: controller.signal });
        const payload = await response.json() as SearchResponse;
        if (!response.ok) {
          throw new Error(payload.error || "Search failed. Please try again.");
        }
        setResults(payload.results ?? []);
        setSearched(true);
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === "AbortError") return;
        setResults([]);
        setSearched(true);
        setError(caught instanceof Error ? caught.message : "Search failed. Please try again.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, type]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="title-search">Search movies, TV shows, or people</label>
        <input
          id="title-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search movies, TV shows, or people…"
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-violet-300/50"
        />
        <label className="sr-only" htmlFor="search-type">Search category</label>
        <select
          id="search-type"
          value={type}
          onChange={(event) => setType(event.target.value as SearchType)}
          className="rounded-xl border border-white/10 bg-[#15151d] px-4 py-3 text-sm text-white outline-none focus:border-violet-300/50"
        >
          <option value="movie">Movies</option>
          <option value="tv">TV shows</option>
          <option value="person">People</option>
        </select>
      </div>

      <div aria-live="polite" className="mt-7">
        {loading && <p className="py-8 text-sm text-white/55">Searching TMDB…</p>}
        {!loading && error && <p role="alert" className="rounded-xl border border-red-300/20 bg-red-400/10 px-4 py-3 text-sm text-red-100">{error}</p>}
        {!loading && !error && searched && results.length === 0 && (
          <p className="py-8 text-sm text-white/55">No {type === "person" ? "people" : type === "tv" ? "TV shows" : "movies"} found for “{query.trim()}”.</p>
        )}
        {!loading && !error && results.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {results.map((item) => {
              if (isPerson(item)) {
                return (
                  <article key={`person-${item.id}`} className="overflow-hidden rounded-xl border border-white/[0.07] bg-panel">
                    <div className="relative aspect-[2/3] bg-gradient-to-br from-violet-950 via-panel to-ink">
                      {item.profile && <Image src={item.profile} alt={`${item.name} portrait`} fill sizes="(max-width: 640px) 45vw, 18vw" className="object-cover" />}
                    </div>
                    <div className="p-3">
                      <h2 className="truncate text-sm font-semibold">{item.name}</h2>
                      <p className="mt-1 truncate text-xs text-white/45">{item.department || "Person"}</p>
                      <p className="mt-2 line-clamp-2 text-[11px] text-white/40">Known for: {item.knownFor || "—"}</p>
                    </div>
                  </article>
                );
              }

              return (
                <Link key={`${item.mediaType}-${item.id}`} href={`/details/${item.id}?type=${item.mediaType}`} className="group overflow-hidden rounded-xl border border-white/[0.07] bg-panel transition hover:-translate-y-1 hover:border-white/20">
                  <div className="relative aspect-[2/3] bg-gradient-to-br from-violet-950 via-panel to-ink">
                    {item.poster && <Image src={item.poster} alt={`${item.title} artwork`} fill sizes="(max-width: 640px) 45vw, 18vw" className="object-cover transition group-hover:scale-[1.03]" />}
                  </div>
                  <div className="p-3">
                    <h2 className="truncate text-sm font-semibold">{item.title}</h2>
                    <p className="mt-1 truncate text-xs text-white/45">{item.year} · {item.category}</p>
                    {item.rating !== "NR" && <p className="mt-2 text-xs text-amber-200">★ {item.rating}</p>}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
        {!loading && !error && !searched && <p className="py-8 text-sm text-white/45">Enter at least two characters to search.</p>}
      </div>
    </div>
  );
}
