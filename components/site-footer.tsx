import { Clapperboard } from "lucide-react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer id="footer" className="mt-20 border-t border-white/[0.07] bg-[#0c0c11]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-7 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-black tracking-[-0.05em]">
            <Clapperboard size={17} className="text-violet-300" /> CINE<span className="text-violet-300">FORGE</span>
          </Link>
          <p className="mt-2 max-w-md text-[11px] leading-5 text-white/40">Your next story starts here. Discover a handpicked world of films and series.</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-white/45">
          <Link href="/movies" className="hover:text-white">Explore movies</Link>
          <Link href="/tv" className="hover:text-white">TV shows</Link>
          <Link href="/search" className="hover:text-white">Search</Link>
          <Link href="/admin/video-sources" className="hover:text-white">Source admin</Link>
          <Link href="/" className="hover:text-white">Back to top ↑</Link>
        </div>
        <p className="text-[10px] text-white/30">© 2026 CineForge · Movie and TV metadata by TMDB</p>
      </div>
    </footer>
  );
}
