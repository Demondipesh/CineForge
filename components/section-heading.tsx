import { ArrowRight } from "lucide-react";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  href?: string;
  action?: string;
};

export function SectionHeading({ eyebrow, title, href = "#discover", action = "View all" }: SectionHeadingProps) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300">{eyebrow}</p>}
        <h2 className="text-xl font-bold tracking-[-0.035em] text-white sm:text-[22px]">{title}</h2>
      </div>
      <a href={href} className="group mb-0.5 flex shrink-0 items-center gap-1.5 text-[12px] font-semibold text-white/45 transition hover:text-white">
        {action}<ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
      </a>
    </div>
  );
}
