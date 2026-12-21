import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Play, Star } from "lucide-react";
import { ContentRail } from "@/components/content-rail";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getMovieDetails, getTvDetails, mapTmdbMovie, mapTmdbTv, tmdbImage } from "@/src/lib/tmdb";
import { getPlayableVideoSources } from "@/src/lib/video-sources";
import type { TmdbMovieDetails, TmdbTvDetails } from "@/src/types/movie";

export const dynamic = "force-dynamic";

function formatRuntime(minutes: number | null | undefined) {
  if (!minutes || minutes < 1) return null;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return hours ? `${hours}h ${remainingMinutes}m` : `${remainingMinutes}m`;
}

function formatDate(value: string) {
  if (!value) return "Release date unavailable";
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(date);
}

export default async function DetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const [{ id: idParam }, { type }] = await Promise.all([params, searchParams]);
  const id = Number(idParam);
  if (!Number.isSafeInteger(id) || id < 1 || (type && type !== "movie" && type !== "tv")) notFound();

  const mediaType = type === "tv" ? "tv" : "movie";
  let detail: TmdbMovieDetails | TmdbTvDetails;
  let title: string;
  let releaseDate: string;
  let runtime: number | null | undefined;
  if (mediaType === "tv") {
    detail = await getTvDetails(id);
    title = detail.name;
    releaseDate = detail.first_air_date;
    runtime = detail.episode_run_time?.[0];
  } else {
    detail = await getMovieDetails(id);
    title = detail.title;
    releaseDate = detail.release_date;
    runtime = detail.runtime;
  }
  const poster = tmdbImage(detail.poster_path, "w500");
  const backdrop = tmdbImage(detail.backdrop_path, "w780");
  const director = detail.credits?.crew.find((member) => member.job === "Director");
  const cast = detail.credits?.cast.slice(0, 12) ?? [];
  const similar = detail.similar?.results ?? [];
  const detailItems = similar.map((item) => "title" in item ? mapTmdbMovie(item) : mapTmdbTv(item));
  const recommendationResults = detail.recommendations?.results ?? [];
  const recommendations = recommendationResults.map((item) => "title" in item ? mapTmdbMovie(item) : mapTmdbTv(item));
  const trailer = detail.videos?.results.find(
    (video) => video.site === "YouTube" && video.type === "Trailer" && video.official,
  ) ?? detail.videos?.results.find((video) => video.site === "YouTube" && video.type === "Trailer");
  const playbackSources = mediaType === "movie" && process.env.DATABASE_URL
    ? await getPlayableVideoSources(id)
    : [];

  return (
    <main className="min-h-screen overflow-hidden bg-ink text-white">
      <SiteHeader />
      <section className="relative isolate min-h-[420px] overflow-hidden border-b border-white/[0.06] sm:min-h-[500px]">
        {backdrop && <Image src={backdrop} alt="" fill priority sizes="100vw" className="object-cover object-center" />}
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/25" />
        <div className="relative mx-auto flex min-h-[420px] max-w-[1440px] items-end px-5 pb-10 pt-16 sm:min-h-[500px] sm:px-8 lg:px-12">
          <div className="grid w-full gap-8 sm:grid-cols-[190px_1fr] sm:items-end lg:grid-cols-[240px_1fr] lg:gap-10">
            <div className="relative hidden aspect-[2/3] overflow-hidden rounded-xl border border-white/10 bg-panel shadow-2xl sm:block">
              {poster ? (
                <Image src={poster} alt={`${title} poster`} fill sizes="240px" className="object-cover" />
              ) : (
                <div className="grid h-full place-items-center px-5 text-center text-sm text-white/45">Poster unavailable</div>
              )}
            </div>
            <div className="max-w-3xl">
              <Link href={mediaType === "tv" ? "/tv" : "/movies"} className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-white/60 transition hover:text-white">
                <ArrowLeft size={14} /> Back to {mediaType === "tv" ? "TV shows" : "movies"}
              </Link>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300">{mediaType === "tv" ? "TV series" : "Movie"}</p>
              <h1 className="text-4xl font-black leading-tight tracking-[-0.06em] sm:text-6xl">{title}</h1>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/65">
                <span className="flex items-center gap-1.5 text-amber-200"><Star size={14} fill="currentColor" />{detail.vote_average > 0 ? detail.vote_average.toFixed(1) : "Not rated"}</span>
                <span>{formatDate(releaseDate)}</span>
                {formatRuntime(runtime) && <span>{formatRuntime(runtime)}{mediaType === "tv" ? " per episode" : ""}</span>}
                {mediaType === "tv" && "number_of_seasons" in detail && detail.number_of_seasons ? <span>{detail.number_of_seasons} seasons</span> : null}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {detail.genres?.map((genre) => <span key={genre.id} className="rounded-full border border-white/15 bg-black/20 px-3 py-1 text-[11px] text-white/75">{genre.name}</span>)}
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {mediaType === "movie" && (
                  <Link href={`/watch/${id}`} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-ember px-6 py-3 text-sm font-bold text-white shadow-glow transition hover:brightness-110">
                    <Play size={15} fill="currentColor" /> Watch Now
                  </Link>
                )}
                {trailer ? (
                  <a href={`https://www.youtube.com/watch?v=${encodeURIComponent(trailer.key)}`} target="_blank" rel="noreferrer" className="inline-flex rounded-full border border-white/20 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/10">
                    Watch trailer
                  </a>
                ) : null}
                {playbackSources.length === 0 && mediaType === "movie" ? (
                  <span className="inline-flex rounded-full border border-white/15 px-5 py-3 text-xs font-semibold text-white/55">
                    Currently unavailable
                  </span>
                ) : null}
                {mediaType === "movie" && playbackSources.length === 0 && (
                  <span className="w-full text-xs text-white/40">
                    No authorized full-length playback source is currently configured.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-12 px-5 py-10 sm:px-8 lg:space-y-14 lg:px-12">
        <section className="grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(220px,1fr)]">
          <div>
            <h2 className="mb-3 text-xl font-bold">Overview</h2>
            <p className="max-w-4xl text-sm leading-7 text-white/65">{detail.overview || "No overview is available for this title."}</p>
          </div>
          <div className="space-y-4 rounded-xl border border-white/[0.07] bg-panel p-5 text-sm">
            <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Release date</p><p className="mt-1 text-white/80">{formatDate(releaseDate)}</p></div>
            {formatRuntime(runtime) && <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Runtime</p><p className="mt-1 text-white/80">{formatRuntime(runtime)}{mediaType === "tv" ? " per episode" : ""}</p></div>}
            {director && <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Director</p><p className="mt-1 text-white/80">{director.name}</p></div>}
            <p className="border-t border-white/[0.07] pt-4 text-[11px] leading-5 text-white/35">Playback is shown only when an administrator has registered an authorized source. TMDB provides metadata and artwork.</p>
          </div>
        </section>

        {cast.length > 0 && (
          <section>
            <h2 className="mb-5 text-xl font-bold">Cast</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {cast.map((person) => (
                <div key={`${person.id}-${person.order}`} className="rounded-xl border border-white/[0.07] bg-panel p-4">
                  <p className="truncate text-sm font-semibold">{person.name}</p>
                  <p className="mt-1 truncate text-xs text-white/45">{person.character || "Cast"}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {detailItems.length > 0 && (
          <section>
            <h2 className="mb-5 text-xl font-bold">Similar titles</h2>
            <ContentRail items={detailItems} />
          </section>
        )}
        {recommendations.length > 0 && (
          <section>
            <h2 className="mb-5 text-xl font-bold">Recommendations</h2>
            <ContentRail items={recommendations} />
          </section>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}
