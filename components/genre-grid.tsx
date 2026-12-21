import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Genre, MovieCardItem } from "@/src/types/movie";

export function GenreGrid({
  genres,
  titles,
  catalogPath = "movies",
}: {
  genres: Genre[];
  titles: MovieCardItem[];
  catalogPath?: "movies" | "tv";
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {genres.slice(0, 12).map((genre) => {
        const backdrop = titles.find((title) => title.category.includes(genre.name))?.backdrop;
        return (
        <Link key={genre.id} href={`/${catalogPath}?genre=${genre.id}`} className="group relative isolate flex min-h-[128px] items-end overflow-hidden rounded-xl border border-white/[0.07] bg-panel p-4 transition hover:-translate-y-0.5 hover:border-violet-300/30 sm:min-h-[150px]">
          {backdrop && <Image src={backdrop} alt="" fill sizes="(max-width: 640px) 45vw, 18vw" className="object-cover opacity-45 transition duration-500 group-hover:scale-105 group-hover:opacity-60" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
          <div className="relative">
            <p className="text-sm font-bold text-white">{genre.name}</p>
            <p className="mt-1 text-[10px] text-white/50">Explore movies</p>
          </div>
          <ArrowUpRight size={15} className="absolute right-3 top-3 text-white/60 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
        </Link>
        );
      })}
    </div>
  );
}
