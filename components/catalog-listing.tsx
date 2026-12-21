import { ContentRail } from "@/components/content-rail";
import { SectionHeading } from "@/components/section-heading";
import type { MovieCardItem } from "@/src/types/movie";

export function CatalogListing({
  title,
  eyebrow,
  items,
}: {
  title: string;
  eyebrow: string;
  items: MovieCardItem[];
}) {
  return (
    <section>
      <SectionHeading eyebrow={eyebrow} title={title} />
      {items.length > 0 ? (
        <ContentRail items={items} />
      ) : (
        <p className="rounded-xl border border-white/[0.07] bg-panel px-5 py-8 text-sm text-white/55">No titles found in this collection.</p>
      )}
    </section>
  );
}
