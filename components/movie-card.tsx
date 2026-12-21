"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, Plus, Star } from "lucide-react";
import type { MovieCardItem } from "@/src/types/movie";

type MovieCardProps = {
  title: MovieCardItem;
  rank?: number;
};

export function MovieCard({ title, rank }: MovieCardProps) {
  const [saved, setSaved] = useState(false);
  const detailHref = `/details/${title.id}?type=${title.mediaType}`;

  return (
    <article className="group min-w-0">
      <div className="poster-shine relative aspect-[2/3] overflow-hidden rounded-xl border border-white/[0.07] bg-panel transition duration-300 group-hover:-translate-y-1 group-hover:border-white/20 group-hover:shadow-[0_14px_38px_rgba(0,0,0,0.42)]">
        <Link href={detailHref} aria-label={`View ${title.title} details`} className="absolute inset-0">
          {title.poster ? (
            <Image
              src={title.poster}
              alt={`${title.title} artwork`}
              fill
              sizes="(max-width: 640px) 42vw, (max-width: 1024px) 22vw, 15vw"
              className="object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="grid h-full place-items-center bg-gradient-to-br from-violet-950 via-panel to-ink px-4 text-center text-sm font-bold text-white/55">
              {title.title}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
          {rank && <span className="absolute left-2.5 top-2.5 grid h-7 min-w-7 place-items-center rounded-full bg-black/55 px-2 text-[11px] font-bold text-white backdrop-blur">{rank}</span>}
        </Link>
        <button
          onClick={() => setSaved((value) => !value)}
          aria-label={saved ? `Remove ${title.title} from My List` : `Add ${title.title} to My List`}
          aria-pressed={saved}
          className={`absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full backdrop-blur transition ${saved ? "bg-violet-400 text-white" : "bg-black/45 text-white/85 hover:bg-white hover:text-ink"}`}
        >
          {saved ? <Check size={15} strokeWidth={2.7} /> : <Plus size={16} />}
        </button>
      </div>
      <div className="mt-2.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-[13px] font-semibold text-white/90">
            <Link href={detailHref} className="hover:text-white">{title.title}</Link>
          </h3>
          <p className="mt-1 truncate text-[11px] text-white/40">{title.year}  ·  {title.category}</p>
        </div>
        {title.rating !== "NR" && (
          <span className="flex shrink-0 items-center gap-1 pt-0.5 text-[11px] font-semibold text-amber-200/90">
            <Star size={11} fill="currentColor" />{title.rating}
          </span>
        )}
      </div>
    </article>
  );
}
