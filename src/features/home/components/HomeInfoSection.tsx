import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export interface HomeInfoCardData {
  icon: LucideIcon;
  title: string;
  accent: string;
  points: string[];
}

interface HomeInfoSectionProps {
  id?: string;
  title: ReactNode;
  description: string;
  items: HomeInfoCardData[];
  numbered?: boolean;
  /** Grid columns on wide screens, chosen so every row is full. */
  columns: string;
}

export default function HomeInfoSection({
  id,
  title,
  description,
  items,
  numbered = false,
  columns,
}: HomeInfoSectionProps) {
  const List = numbered ? "ol" : "ul";

  return (
    <section id={id} className="scroll-mt-4 py-8 lg:py-12">
      <div className="mx-auto mb-6 max-w-3xl text-center lg:mb-10">
        <h2 className="theme-text-primary text-2xl font-black sm:text-4xl">{title}</h2>
        <p className="theme-text-muted mt-3 text-sm leading-6 sm:text-base sm:leading-7">
          {description}
        </p>
      </div>

      <List className={`grid gap-3 sm:grid-cols-2 lg:gap-4 ${columns}`}>
        {items.map(({ icon: Icon, title: itemTitle, accent, points }, index) => (
          <li key={itemTitle} className="landing-card rounded-2xl p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <span className="landing-icon-box flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                <Icon className={`h-5 w-5 ${accent}`} aria-hidden="true" />
              </span>
              <h3 className="theme-text-primary text-base font-bold leading-tight">
                {numbered && `${index + 1}. `}
                {itemTitle}
              </h3>
            </div>
            <ul className="theme-text-muted mt-3 list-disc space-y-1 pl-5 text-sm leading-6">
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </li>
        ))}
      </List>
    </section>
  );
}
