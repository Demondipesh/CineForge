"use client";

import { useState } from "react";
import { Clapperboard, Menu, Search, X } from "lucide-react";
import Link from "next/link";

const links = [
  { label: "Discover", href: "/" },
  { label: "Movies", href: "/movies" },
  { label: "Series", href: "/tv" },
  { label: "Search", href: "/search" },
  ...(process.env.NODE_ENV === "development"
    ? [{ label: "Test Video Player", href: "/playback-test" }]
    : []),
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-ink/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link href="/" className="flex items-center gap-2.5" aria-label="CineForge home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent to-ember shadow-glow">
            <Clapperboard size={19} strokeWidth={2.2} />
          </span>
          <span className="text-[19px] font-black tracking-[-0.06em]">CINE<span className="text-violet-300">FORGE</span></span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {links.map((link, index) => (
            <Link key={link.label} href={link.href} className={`text-[13px] font-medium transition-colors hover:text-white ${index === 0 ? "text-white" : "text-white/55"}`}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <Link href="/search" aria-label="Search titles" className="grid h-10 w-10 place-items-center rounded-full text-white/65 transition hover:bg-white/[0.08] hover:text-white">
            <Search size={18} />
          </Link>
          <Link href="/movies" className="rounded-full border border-white/15 px-4 py-2 text-[12px] font-semibold text-white/85 transition hover:border-violet-300/60 hover:bg-violet-300/10">
            Browse
          </Link>
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-full text-white sm:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
      {menuOpen && (
        <nav className="border-t border-white/[0.06] bg-[#0e0e14] px-5 py-4 sm:hidden" aria-label="Mobile navigation">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link key={link.label} href={link.href} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-3 text-sm text-white/75 hover:bg-white/[0.06] hover:text-white">
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
