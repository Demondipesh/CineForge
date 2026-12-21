import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clapperboard, Sparkles, Star } from "lucide-react";
import type { MovieCardItem } from "@/src/types/movie";

export function Hero({ title }: { title: MovieCardItem }) {
  const detailHref = `/details/${title.id}?type=${title.mediaType}`;

  return (
    <section id="featured" className="relative isolate min-h-[590px] overflow-hidden sm:min-h-[650px] lg:min-h-[700px]">
      {title.backdrop && <Image src={title.backdrop} alt="" fill priority sizes="100vw" className="object-cover object-[62%_42%]" />}
      <div className="hero-wash absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#09090d]/30 via-transparent to-transparent" />
      <div className="relative mx-auto flex min-h-[590px] max-w-[1440px] items-center px-5 pb-12 pt-16 sm:min-h-[650px] sm:px-8 lg:min-h-[700px] lg:px-12">
        <div className="max-w-[620px] pt-8 sm:pt-0">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-violet-200 backdrop-blur">
            <Sparkles size={12} /> CineForge spotlight
          </div>
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.24em] text-white/55">Trending on TMDB</p>
          <h1 className="max-w-[600px] text-5xl font-black leading-[0.98] tracking-[-0.065em] text-white drop-shadow-lg sm:text-7xl lg:text-[88px]">
            {title.title}
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] font-medium text-white/65">
            <span className="flex items-center gap-1.5 text-amber-200"><Star size={13} fill="currentColor" />{title.rating}</span>
            <span>{title.year}</span><span className="h-1 w-1 rounded-full bg-white/35" />
            <span>{title.category}</span>
          </div>
          <p className="mt-5 max-w-[500px] text-sm leading-6 text-white/65 sm:text-[15px] sm:leading-7">
            {title.overview || "Discover details, cast, and more about this title."}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/movies" className="group inline-flex items-center gap-2.5 rounded-full bg-white px-5 py-3 text-[13px] font-bold text-ink transition hover:bg-violet-100">
              <Clapperboard size={15} /> Explore films
              <ArrowRight size={14} className="ml-1 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href={detailHref} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.07] px-5 py-3 text-[13px] font-semibold text-white backdrop-blur transition hover:border-white/40 hover:bg-white/[0.12]">
              More details <ArrowRight size={14} />
            </Link>
          </div>
          <div className="mt-5 text-[11px] text-white/40">Metadata and artwork provided by TMDB.</div>
        </div>
      </div>
    </section>
  );
}
