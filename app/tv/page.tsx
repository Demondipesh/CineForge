import { CatalogListing } from "@/components/catalog-listing";
import { GenreGrid } from "@/components/genre-grid";
import { SectionHeading } from "@/components/section-heading";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPopularTvShows, getTrendingTvShows, getTvGenres, getTvShowsByGenre } from "@/src/lib/tmdb";

export const dynamic = "force-dynamic";

export default async function TvPage({
  searchParams,
}: {
  searchParams: Promise<{ genre?: string }>;
}) {
  const { genre: genreParam } = await searchParams;
  const genreId = genreParam && /^\d+$/.test(genreParam) ? Number(genreParam) : undefined;
  const [trending, popular, genres] = await Promise.all([
    getTrendingTvShows(),
    getPopularTvShows(),
    getTvGenres(),
  ]);
  const genreName = genres.find((genre) => genre.id === genreId)?.name;
  const genreItems = genreId ? await getTvShowsByGenre(genreId) : [];

  return (
    <main className="min-h-screen overflow-hidden bg-ink text-white">
      <SiteHeader />
      <div className="mx-auto max-w-[1440px] space-y-12 px-5 py-12 sm:px-8 lg:space-y-14 lg:px-12">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300">Series worth staying in for</p>
          <h1 className="text-4xl font-black tracking-[-0.06em] sm:text-5xl">TV Shows</h1>
        </div>
        <CatalogListing title="Trending TV" eyebrow="What's everyone watching?" items={trending} />
        <CatalogListing title="Popular TV shows" eyebrow="Find your next series" items={popular} />
        {genreId && <CatalogListing title={genreName ?? "TV shows"} eyebrow="Browse by genre" items={genreItems} />}
        <section>
          <SectionHeading eyebrow="Find your kind of story" title="Browse TV genres" />
          <GenreGrid genres={genres} titles={[...trending, ...popular]} catalogPath="tv" />
        </section>
      </div>
      <SiteFooter />
    </main>
  );
}
