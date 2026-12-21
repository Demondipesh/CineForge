import { SearchExperience } from "@/components/search-experience";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function SearchPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-ink text-white">
      <SiteHeader />
      <div className="mx-auto min-h-[65vh] max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300">Find your next story</p>
        <h1 className="mb-7 text-4xl font-black tracking-[-0.06em] sm:text-5xl">Search CineForge</h1>
        <SearchExperience />
      </div>
      <SiteFooter />
    </main>
  );
}
