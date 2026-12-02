import { BadgeCheck, MessageCircleMore, Wallet, Users } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";

const FEATURES = [
  {
    icon: BadgeCheck,
    title: "Transparent Trust",
    accent: "home-icon-emerald",
    description:
      "Profiles include reviews, trust scores, badges and response metrics so you can make informed decisions.",
    mobilePoints: [
      "See reviews and trust scores",
      "Explore earned badges",
      "Check response insights",
    ],
  },
  {
    icon: MessageCircleMore,
    title: "Direct Conversations",
    accent: "home-icon-cyan",
    description:
      "Start a secure in-app conversation with an applicant directly from their offer.",
    mobilePoints: [
      "Review an applicant's offer",
      "Start a conversation from the offer",
      "Chat privately in the app",
    ],
  },
  {
    icon: Wallet,
    title: "Zero Commission",
    accent: "home-icon-amber",
    description:
      "HuntInTown never takes a percentage from your agreed payment. You decide the price together.",
    mobilePoints: [
      "No platform commission",
      "Agree on pricing directly",
      "Payments remain between users",
    ],
  },
  {
    icon: Users,
    title: "Built for Communities",
    accent: "home-icon-sky",
    description:
      "Find reliable people nearby for everyday tasks, services and local collaborations.",
    mobilePoints: [
      "Find people nearby",
      "Get help with everyday tasks",
      "Connect for local services and collaborations",
    ],
  },
];

export default function WhyHuntInTown() {
  return (
    <section className="py-4 lg:py-12">
      <div className="">
        <div className="text-center max-w-3xl mx-auto mb-4 lg:mb-12">
          <p className="landing-eyebrow hidden font-semibold uppercase tracking-[0.2em] text-sm lg:block">
            WHY HUNTINTOWN
          </p>

          <h2 className="text-3xl sm:text-4xl font-black theme-text-primary lg:mt-3">
            Built Around Trust,
            <span className="landing-eyebrow"> Not Transactions</span>
          </h2>

          <p className="mt-3 sm:mt-5 text-sm sm:text-base theme-text-muted leading-6 sm:leading-relaxed">
            HuntInTown helps neighbours connect with confidence through
            transparent reputation, direct communication and a community-first
            marketplace.
          </p>
        </div>

        {/* Mobile carousel */}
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
            {FEATURES.map((feature) => {
              const Icon = feature.icon;

              return (
                <SwiperSlide key={feature.title} className="h-auto">
                  <FeatureCard feature={feature} Icon={Icon} />
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>

        {/* Desktop carousel */}
        <div className="hidden lg:block">
          <Swiper
            modules={[Pagination]}
            pagination={{ clickable: true }}
            spaceBetween={24}
            slidesPerView={2}
            breakpoints={{
              1280: { slidesPerView: 3 },
            }}
            className="home-feature-carousel px-1 pt-2 pb-2"
          >
            {FEATURES.map((feature, index) => {
            const Icon = feature.icon;

            return (
                <SwiperSlide key={feature.title}>
                  <FeatureCardDesktop
                    feature={feature}
                    index={index}
                    Icon={Icon}
                  />
                </SwiperSlide>
            );
            })}
          </Swiper>
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  feature,
  Icon,
}: {
  feature: {
    title: string;
    mobilePoints: string[];
    accent: string;
  };
  Icon: React.ElementType;
}) {
  return (
    <div
      className="
        group
        h-full
        rounded-2xl
        landing-card
        p-5 sm:p-7
      "
    >
      <div className="mb-3 flex items-center gap-3">
        <div className="landing-icon-box flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
          <Icon className={`h-5 w-5 ${feature.accent}`} aria-hidden="true" />
        </div>
        <h3 className="text-base font-bold theme-text-primary">{feature.title}</h3>
      </div>

      <ul className="list-disc space-y-1 pl-5 text-sm leading-6 theme-text-muted">
        {feature.mobilePoints.map((point) => <li key={point}>{point}</li>)}
      </ul>
    </div>
  );
}

function FeatureCardDesktop({
  feature,
  index,
  Icon,
}: {
  feature: {
    title: string;
    description: string;
    accent: string;
  };
  index: number;
  Icon: React.ElementType;
}) {
  return (
    <article className="home-feature-card rounded-2xl landing-card p-6 sm:p-7">
      <div className="flex items-center justify-between">
        <p className="font-mono text-sm font-semibold uppercase tracking-wider landing-eyebrow">
          Benefit {String(index + 1).padStart(2, "0")}
        </p>
        <div className="landing-icon-box flex h-12 w-12 items-center justify-center rounded-xl">
          <Icon className={`h-6 w-6 ${feature.accent}`} aria-hidden="true" />
        </div>
      </div>

      <h3 className="mt-5 text-xl font-bold theme-text-primary">
        {feature.title}
      </h3>

      <p className="mt-4 text-sm leading-6 theme-text-muted">
        {feature.description}
      </p>
    </article>
  );
}
