import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ContentRail } from "@/components/content-rail";
import { GenreGrid } from "@/components/genre-grid";
import { Hero } from "@/components/hero";
import { SectionHeading } from "@/components/section-heading";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  getMovieGenres,
  getNowPlayingMovies,
  getPopularMovies,
  getPopularTvShows,
  getTopRatedMovies,
  getTrendingMovies,
  getTrendingTvShows,
  getUpcomingMovies,
} from "@/src/lib/tmdb";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [trending, popular, topRated, nowPlaying, popularTv, trendingTv, upcoming, genres] = await Promise.all([
    getTrendingMovies(),
    getPopularMovies(),
    getTopRatedMovies(),
    getNowPlayingMovies(),
    getPopularTvShows(),
    getTrendingTvShows(),
    getUpcomingMovies(),
    getMovieGenres(),
  ]);
  const heroTitle = trending.find((title) => title.backdrop) ?? popular.find((title) => title.backdrop) ?? trending[0] ?? popular[0];
  const allTitles = [...trending, ...popular, ...topRated, ...nowPlaying];
  const curated = [...trending.slice(0, 3), ...topRated.slice(0, 3)];

  return (
    <main id="top" className="min-h-screen overflow-hidden bg-ink text-white">
      <SiteHeader />
      {heroTitle ? <Hero title={heroTitle} /> : <div className="mx-auto max-w-[1440px] px-5 py-20 text-white/60">No featured titles are available right now.</div>}

      <div id="discover" className="relative z-10 mx-auto -mt-2 max-w-[1440px] space-y-12 px-5 pb-8 sm:space-y-14 sm:px-8 lg:space-y-[68px] lg:px-12">
        <section id="trending">
          <SectionHeading eyebrow="The conversation" title="Trending this week" href="/movies" />
          <ContentRail items={trending} ranked />
        </section>

        <section id="movies">
          <SectionHeading eyebrow="Made for your next movie night" title="Popular movies" href="/movies" />
          <ContentRail items={popular} />
        </section>

        <section>
          <SectionHeading eyebrow="Critics & viewers agree" title="Top rated" href="/movies" />
          <ContentRail items={topRated} />
        </section>

        <section>
          <SectionHeading eyebrow="Fresh from the premiere" title="Now playing" href="/movies" />
          <ContentRail items={nowPlaying} />
        </section>

        <section id="series">
          <SectionHeading eyebrow="Your next episode is waiting" title="Popular TV shows" href="/tv" action="Explore series" />
          <ContentRail items={popularTv} />
        </section>

        <section>
          <SectionHeading eyebrow="What's everyone watching?" title="Trending TV" href="/tv" action="Explore series" />
          <ContentRail items={trendingTv} />
        </section>

        <section>
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300">A little something for you</p>
              <h2 className="text-xl font-bold tracking-[-0.035em] sm:text-[22px]">Picked for your next watch</h2>
            </div>
            <Link href="/movies" className="mb-0.5 flex shrink-0 items-center gap-1.5 text-[12px] font-semibold text-white/45 transition hover:text-white">Browse more<ArrowRight size={14} /></Link>
          </div>
          <ContentRail items={curated} />
        </section>

        <section id="genres">
          <SectionHeading eyebrow="Find your kind of story" title="Browse by mood" href="/movies" action="All genres" />
          <GenreGrid genres={genres} titles={allTitles} />
        </section>

        <section>
          <SectionHeading eyebrow="Coming around the corner" title="Coming soon" href="/movies" action="Release calendar" />
          <ContentRail items={upcoming} />
        </section>
      </div>
      <SiteFooter />
    </main>
  );
}
