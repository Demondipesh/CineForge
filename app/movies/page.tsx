import { CatalogListing } from "@/components/catalog-listing";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  getMovieGenres,
  getMoviesByGenre,
  getNowPlayingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getTrendingMovies,
  getUpcomingMovies,
} from "@/src/lib/tmdb";

export const dynamic = "force-dynamic";

export default async function MoviesPage({
  searchParams,
}: {
  searchParams: Promise<{ genre?: string }>;
}) {
  const { genre: genreParam } = await searchParams;
  const genreId = genreParam && /^\d+$/.test(genreParam) ? Number(genreParam) : undefined;

  if (genreId) {
    const [genres, items] = await Promise.all([getMovieGenres(), getMoviesByGenre(genreId)]);
    const genreName = genres.find((genre) => genre.id === genreId)?.name ?? "Movies";
    return (
      <main className="min-h-screen overflow-hidden bg-ink text-white">
        <SiteHeader />
        <div className="mx-auto max-w-[1440px] space-y-12 px-5 py-12 sm:px-8 lg:px-12">
          <CatalogListing title={genreName} eyebrow="Browse by genre" items={items} />
        </div>
        <SiteFooter />
      </main>
    );
  }

  const [trending, popular, topRated, nowPlaying, upcoming] = await Promise.all([
    getTrendingMovies(),
    getPopularMovies(),
    getTopRatedMovies(),
    getNowPlayingMovies(),
    getUpcomingMovies(),
  ]);

  return (
    <main className="min-h-screen overflow-hidden bg-ink text-white">
      <SiteHeader />
      <div className="mx-auto max-w-[1440px] space-y-12 px-5 py-12 sm:px-8 lg:space-y-14 lg:px-12">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300">Explore the collection</p>
          <h1 className="text-4xl font-black tracking-[-0.06em] sm:text-5xl">Movies</h1>
        </div>
        <CatalogListing title="Trending this week" eyebrow="The conversation" items={trending} />
        <CatalogListing title="Popular movies" eyebrow="Made for movie night" items={popular} />
        <CatalogListing title="Top rated" eyebrow="Critics & viewers agree" items={topRated} />
        <CatalogListing title="Now playing" eyebrow="Fresh from the premiere" items={nowPlaying} />
        <CatalogListing title="Coming soon" eyebrow="On the horizon" items={upcoming} />
      </div>
      <SiteFooter />
    </main>
  );
}
