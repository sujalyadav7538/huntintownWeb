
import { Handshake, Shield, Wallet, ArrowRight } from "lucide-react";

import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";

const PRINCIPLES = [
  {
    icon: Wallet,
    title: "Fair Payments",
    color: "home-icon-emerald",
    points: [
      "No platform commission",
      "Agree on pricing directly",
      "Payments remain between users",
    ],
  },
  {
    icon: Handshake,
    title: "Respect Commitments",
    color: "home-icon-cyan",
    points: [
      "Start conversations with the helpers you want to contact",
      "Communicate clearly",
      "Complete agreed work honestly",
    ],
  },
  {
    icon: Shield,
    title: "Stay Safe",
    color: "home-icon-red",
    points: [
      "Review profiles before starting a conversation",
      "Meet in safe public locations when required",
      "Use HuntInTown chat for communication",
    ],
  },
];

export default function CommunityPrinciples() {
  return (
    <section id="community-principles" className="py-4 lg:py-12 scroll-mt-20">
      <div className="">
        <div className="text-center max-w-3xl mx-auto mb-4 lg:mb-12">
          <p className="hidden uppercase tracking-[0.2em] landing-eyebrow text-sm font-semibold lg:block">
            COMMUNITY FIRST
          </p>

          <h2 className="text-3xl sm:text-4xl font-black theme-text-primary lg:mt-3">
            Simple Principles.
            <span className="landing-eyebrow"> Strong Community.</span>
          </h2>

          <p className="mt-3 sm:mt-5 text-sm sm:text-base theme-text-muted leading-6 sm:leading-8">
            HuntInTown is built on transparency, respect and local trust.
            Every member contributes to creating a safer and more reliable
            community.
          </p>
        </div>


        {/* Mobile Swiper */}
        <div className="block lg:hidden">
          <Swiper
            modules={[Pagination]}
            spaceBetween={12}
            slidesPerView={1.12}
            pagination={{
              clickable: true,
            }}
            className="pb-10"
          >
            {PRINCIPLES.map((item) => {
              const Icon = item.icon;

              return (
                <SwiperSlide key={item.title} className="h-auto">
                  <PrincipleCard item={item} Icon={Icon} />
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>


        {/* Desktop Grid */}
        <div className="hidden lg:grid lg:grid-cols-3 gap-8">
          {PRINCIPLES.map((item) => {
            const Icon = item.icon;

            return (
              <PrincipleCard
                key={item.title}
                item={item}
                Icon={Icon}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}


function PrincipleCard({
  item,
  Icon,
}: {
  item: {
    title: string;
    color: string;
    points: string[];
  };
  Icon: React.ElementType;
}) {
  return (
    <div
      className="
        h-full
        rounded-2xl
        landing-card
        p-5 sm:p-8
      "
    >
      <div className="mb-3 flex items-center gap-3 lg:mb-0 lg:block">
        <div
          className="
          w-11 h-11 sm:w-16 sm:h-16
          rounded-xl
          landing-icon-box
          flex shrink-0 items-center justify-center
          lg:mb-6
        "
        >
          <Icon className={`w-5 h-5 sm:w-8 sm:h-8 ${item.color}`} aria-hidden="true" />
        </div>

        <h3 className="text-base font-bold theme-text-primary lg:mb-6 lg:text-2xl">
          {item.title}
        </h3>
      </div>

      <ul className="list-disc space-y-1 pl-5 text-sm leading-6 theme-text-muted lg:hidden">
        {item.points.map((point) => <li key={point}>{point}</li>)}
      </ul>
      <div className="hidden space-y-4 lg:block">
        {item.points.map((point) => (
          <div key={point} className="flex items-start gap-3">
            <ArrowRight className="w-4 h-4 mt-1 landing-eyebrow" aria-hidden="true" />

            <p className="theme-text-muted text-sm leading-6 sm:leading-7">
              {point}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}