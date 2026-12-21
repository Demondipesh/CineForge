"use client";

import Link from "next/link";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-ink px-5 text-white">
      <div className="max-w-lg text-center">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300">CineForge</p>
        <h1 className="text-3xl font-black tracking-[-0.05em]">TMDB data is temporarily unavailable</h1>
        <p className="mt-3 text-sm leading-6 text-white/55">Check the server configuration or try again in a moment.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={reset} className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-ink">Try again</button>
          <Link href="/" className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold">Home</Link>
        </div>
      </div>
    </main>
  );
}
