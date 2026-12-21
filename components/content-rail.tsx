"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { MovieCardItem } from "@/src/types/movie";
import { MovieCard } from "@/components/movie-card";

type ContentRailProps = {
  items: MovieCardItem[];
  ranked?: boolean;
};

export function ContentRail({ items, ranked = false }: ContentRailProps) {
  const railRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: -1 | 1) => {
    railRef.current?.scrollBy({ left: direction * railRef.current.clientWidth * 0.78, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div ref={railRef} className="hide-scrollbar grid grid-flow-col auto-cols-[42%] gap-3 overflow-x-auto scroll-smooth pb-2 sm:auto-cols-[25%] sm:gap-4 lg:auto-cols-[17%] xl:auto-cols-[14.5%]">
        {items.map((item, index) => <MovieCard key={`${item.mediaType}-${item.id}`} title={item} rank={ranked ? index + 1 : undefined} />)}
      </div>
      <div className="pointer-events-none absolute -top-[58px] right-0 hidden gap-2 sm:flex">
        <button onClick={() => scroll(-1)} aria-label="Scroll titles left" className="pointer-events-auto grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 transition hover:bg-white/10 hover:text-white">
          <ChevronLeft size={17} />
        </button>
        <button onClick={() => scroll(1)} aria-label="Scroll titles right" className="pointer-events-auto grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 transition hover:bg-white/10 hover:text-white">
          <ChevronRight size={17} />
        </button>
      </div>
    </div>
  );
}
