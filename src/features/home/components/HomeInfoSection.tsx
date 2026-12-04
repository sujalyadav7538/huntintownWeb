import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/pagination";

export interface HomeInfoCardData {
  icon: LucideIcon;
  title: string;
  accent: string;
  description?: string;
  points?: string[];
  mobilePoints?: string[];
  desktopPoints?: string[];
}

interface HomeInfoSectionProps {
  id?: string;
  eyebrow: string;
  title: ReactNode;
  description: string;
  items: HomeInfoCardData[];
  cardLabel?: string;
}

export default function HomeInfoSection({
  id,
  eyebrow,
  title,
  description,
  items,
  cardLabel,
}: HomeInfoSectionProps) {
  return (
    <section id={id} className="scroll-mt-20 py-4 lg:py-12">
      <div className="mx-auto mb-4 max-w-3xl text-center lg:mb-12">
        <p className="landing-eyebrow hidden text-sm font-semibold uppercase tracking-[0.2em] lg:block">
          {eyebrow}
        </p>
        <h2 className="theme-text-primary mt-0 text-3xl font-black sm:text-4xl lg:mt-3">
          {title}
        </h2>
        <p className="theme-text-muted mt-3 text-sm leading-6 sm:mt-5 sm:text-base sm:leading-8">
          {description}
        </p>
      </div>

      <Swiper
        modules={[Pagination]}
        spaceBetween={12}
        slidesPerView={1.12}
        breakpoints={{
          1024: { slidesPerView: 2, spaceBetween: 24 },
          1280: { slidesPerView: 3, spaceBetween: 24 },
        }}
        pagination={{ clickable: true }}
        className="home-feature-carousel px-1 pt-2 pb-2"
      >
        {items.map((item, index) => (
          <SwiperSlide key={item.title} className="h-auto">
            <HomeInfoCard
              item={item}
              label={
                cardLabel
                  ? `${cardLabel} ${String(index + 1).padStart(2, "0")}`
                  : undefined
              }
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}

function HomeInfoCard({
  item,
  label,
}: {
  item: HomeInfoCardData;
  label?: string;
}) {
  const Icon = item.icon;
  const hasResponsivePoints = Boolean(item.mobilePoints || item.desktopPoints);

  return (
    <article className="home-info-card landing-card flex h-full min-h-60 flex-col rounded-2xl p-5 sm:p-6">
      <div className="flex min-h-12 items-center gap-3">
        <div className="landing-icon-box flex h-12 w-12 shrink-0 items-center justify-center rounded-xl">
          <Icon className={`h-6 w-6 ${item.accent}`} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          {label && (
            <p className="landing-eyebrow mb-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider">
              {label}
            </p>
          )}
          <h3 className="theme-text-primary text-base font-bold leading-tight sm:text-lg">
            {item.title}
          </h3>
        </div>
      </div>

      {item.description && (
        <p className="theme-text-muted mt-4 text-sm leading-6">
          {item.description}
        </p>
      )}

      {item.points && (
        <ul className="theme-text-muted mt-4 list-disc space-y-1 pl-5 text-sm leading-6">
          {item.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
      )}

      {item.mobilePoints && (
        <ul
          className={`theme-text-muted mt-4 list-disc space-y-1 pl-5 text-sm leading-6 ${
            hasResponsivePoints ? "lg:hidden" : ""
          }`}
        >
          {item.mobilePoints.map((point) => <li key={point}>{point}</li>)}
        </ul>
      )}

      {item.desktopPoints && (
        <ul className="theme-text-muted mt-4 hidden list-disc space-y-1 pl-5 text-sm leading-6 lg:block">
          {item.desktopPoints.map((point) => <li key={point}>{point}</li>)}
        </ul>
      )}
    </article>
  );
}
