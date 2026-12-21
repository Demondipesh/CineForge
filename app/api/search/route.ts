import { NextResponse } from "next/server";
import {
  isSearchType,
  searchMovies,
  searchPeople,
  searchTvShows,
  tmdbImage,
  TmdbError,
} from "@/src/lib/tmdb";
import type { PersonSearchItem } from "@/src/types/movie";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const query = params.get("q")?.trim() ?? "";
  const type = params.get("type") ?? "movie";

  if (!isSearchType(type)) {
    return NextResponse.json({ error: "Search type must be movie, tv, or person." }, { status: 400 });
  }
  if (query.length < 2 || query.length > 100) {
    return NextResponse.json({ error: "Search text must be between 2 and 100 characters." }, { status: 400 });
  }

  try {
    if (type === "movie") {
      return NextResponse.json({ results: await searchMovies(query) });
    }
    if (type === "tv") {
      return NextResponse.json({ results: await searchTvShows(query) });
    }

    const people = await searchPeople(query);
    const results: PersonSearchItem[] = people.map((person) => ({
      id: person.id,
      name: person.name,
      department: person.known_for_department,
      profile: tmdbImage(person.profile_path, "w342"),
      knownFor: person.known_for?.map((title) => "title" in title ? title.title : title.name).slice(0, 3).join(", ") ?? "",
    }));
    return NextResponse.json({ results });
  } catch (error) {
    if (error instanceof TmdbError) {
      const status = error.status === 429 ? 429 : error.status && error.status >= 400 && error.status < 500 ? 502 : 503;
      return NextResponse.json({ error: error.message }, { status });
    }
    console.error("TMDB search request failed.", error);
    return NextResponse.json({ error: "Search is temporarily unavailable. Please try again." }, { status: 500 });
  }
}
