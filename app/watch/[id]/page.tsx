import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CircleOff } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { VideoPlayer } from "@/components/video-player";
import { getPlayableVideoSources } from "@/src/lib/video-sources";
import { getMovieDetails, tmdbImage } from "@/src/lib/tmdb";

export const dynamic = "force-dynamic";

export default async function WatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await params;
  const movieId = Number(idParam);
  if (!Number.isSafeInteger(movieId) || movieId < 1) notFound();

  const [movie, eligibleSources] = await Promise.all([
    getMovieDetails(movieId),
    process.env.DATABASE_URL ? getPlayableVideoSources(movieId) : Promise.resolve([]),
  ]);
  const sources = eligibleSources.map(({ id, providerName, sourceType, language, subtitlesAvailable }) => ({
    id,
    providerName,
    sourceType,
    language,
    subtitlesAvailable,
  }));
  const poster = tmdbImage(movie.poster_path, "w500");

  return (
    <main className="min-h-screen bg-ink text-white">
      <SiteHeader />
      <div className="mx-auto min-h-[70vh] max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
        <Link href={`/details/${movieId}`} className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-white/60 transition hover:text-white">
          <ArrowLeft size={14} /> Back to movie
        </Link>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-10">
          <section className="min-w-0">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300">Now watching</p>
            <h1 className="mb-5 text-3xl font-black tracking-[-0.05em] sm:text-4xl">{movie.title}</h1>
            {sources.length > 0 ? (
              <VideoPlayer movieId={movieId} title={movie.title} sources={sources} />
            ) : (
              <div className="grid min-h-64 place-items-center rounded-xl border border-white/10 bg-panel p-8 text-center sm:min-h-[420px]">
                <div className="max-w-md">
                  <CircleOff className="mx-auto mb-4 text-white/40" size={34} />
                  <h2 className="text-xl font-bold">Currently unavailable</h2>
                  <p className="mt-2 text-sm leading-6 text-white/55">
                    CineForge has no active, authorized playback source for this movie.
                  </p>
                  <Link href={`/details/${movieId}`} className="mt-5 inline-flex rounded-full border border-white/15 px-4 py-2 text-xs font-bold text-white/80 transition hover:bg-white/10">
                    Movie details
                  </Link>
                </div>
              </div>
            )}
          </section>
          <aside className="flex gap-4 rounded-xl border border-white/[0.07] bg-panel p-4 lg:block lg:self-start lg:p-5">
            <div className="relative aspect-[2/3] w-20 shrink-0 overflow-hidden rounded-lg bg-black sm:w-24 lg:mb-5 lg:w-full">
              {poster && <Image src={poster} alt={`${movie.title} poster`} fill sizes="260px" className="object-cover" />}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/40">About this film</p>
              <p className="mt-2 line-clamp-5 text-sm leading-6 text-white/65">{movie.overview || "No overview is available."}</p>
              <p className="mt-4 text-[11px] leading-5 text-white/35">Playback is provided only by configured sources that administrators have recorded as authorized.</p>
            </div>
          </aside>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
