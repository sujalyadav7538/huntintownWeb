import {
  FileText,
  Handshake,
  MessageCircle,
  Star,
} from "lucide-react";

import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";

const STEPS = [
  {
    icon: FileText,
    title: "Post a Requirement",
    accent: "home-icon-cyan",
    bullets: [
      "Describe what you need",
      "Set your budget, location and timeline",
    ],
    mobilePoints: [
      "Describe what you need",
      "Set a budget and location",
      "Choose a timeline",
    ],
  },
  {
    icon: Handshake,
    title: "Receive Offers",
    accent: "home-icon-amber",
    bullets: [
      "Nearby helpers submit offers",
      "Each offer explains how they can help",
    ],
    mobilePoints: [
      "Nearby helpers submit offers",
      "Review their proposals",
      "See how each helper can help",
    ],
  },
  {
    icon: MessageCircle,
    title: "Start a Conversation",
    accent: "home-icon-sky",
    bullets: [
      "Review each helper's profile and offer",
      "Start a private chat with the people you want to contact",
    ],
    mobilePoints: [
      "Review each helper's profile",
      "Compare their offers",
      "Start a private chat",
    ],
  },
  {
    icon: MessageCircle,
    title: "Coordinate Securely",
    accent: "home-icon-emerald",
    bullets: [
      "Open a conversation from an individual offer",
      "Discuss the work directly with each helper",
    ],
    mobilePoints: [
      "Open a conversation from an offer",
      "Discuss the work with each helper",
      "Coordinate directly in chat",
    ],
  },
  {
    icon: Star,
    title: "Complete & Review",
    accent: "home-icon-red",
    bullets: [
      "Finish the agreed work",
      "Leave an honest review to build community trust",
    ],
    mobilePoints: [
      "Finish the agreed work",
      "Leave an honest review",
      "Help build community trust",
    ],
  },
];

export default function HowItWorks() {
  return (
    <section className="py-4 lg:py-12">
      <div>
        <div className="text-center max-w-3xl mx-auto mb-4 lg:mb-12">
          <p className="landing-eyebrow hidden uppercase tracking-[0.2em] text-sm font-semibold lg:block">
            HOW IT WORKS
          </p>

          <h2 className="text-3xl sm:text-4xl font-black theme-text-primary lg:mt-3">
            From Requirement
            <span className="landing-eyebrow"> to Completion</span>
          </h2>

          <p className="mt-3 sm:mt-5 text-sm sm:text-base theme-text-muted leading-6 sm:leading-relaxed">
            A simple workflow designed to help local communities connect,
            collaborate and build trust.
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
            className="home-feature-carousel pb-2"
          >
            {STEPS.map((step) => {
              const Icon = step.icon;

              return (
                <SwiperSlide key={step.title} className="h-auto">
                  <StepCardMobile
                    step={step}
                    Icon={Icon}
                  />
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
            className="home-feature-carousel how-it-works-desktop-swiper px-1 pt-2 pb-2"
          >
            {STEPS.map((step, index) => {
              const Icon = step.icon;

              return (
                <SwiperSlide key={step.title}>
                  <StepCardDesktop
                    step={step}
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


function StepCardMobile({
  step,
  Icon,
}: {
  step: {
    title: string;
    accent: string;
    mobilePoints: string[];
  };
  Icon: React.ElementType;
}) {
  return (
    <div
      className="
        h-full
        rounded-2xl
        landing-card
        p-5 sm:p-7
      "
    >
      <div className="mb-4 flex items-center gap-3">
        <div className="landing-icon-box flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-14 sm:w-14">
          <Icon className={`h-5 w-5 sm:h-7 sm:w-7 ${step.accent}`} />
        </div>

        <h3 className="min-w-0 text-base font-bold leading-tight theme-text-primary">
          {step.title}
        </h3>
      </div>

      <ul className="list-disc space-y-1 pl-5 text-sm leading-6 theme-text-muted sm:leading-7">
        {step.mobilePoints.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
    </div>
  );
}

function StepCardDesktop({
  step,
  index,
  Icon,
}: {
  step: {
    title: string;
    accent: string;
    bullets: string[];
  };
  index: number;
  Icon: React.ElementType;
}) {
  return (
    <article className="home-feature-card rounded-2xl landing-card p-6 sm:p-7">
      <div className="flex items-center justify-between">
        <p className="font-mono text-sm font-semibold uppercase tracking-wider landing-eyebrow">
          Step {String(index + 1).padStart(2, "0")}
        </p>
        <div className="landing-icon-box flex h-12 w-12 items-center justify-center rounded-xl">
          <Icon className={`h-6 w-6 ${step.accent}`} aria-hidden="true" />
        </div>
      </div>

      <h3 className="mt-5 text-xl font-bold theme-text-primary">
        {step.title}
      </h3>

      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 theme-text-muted">
        {step.bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
    </article>
  );
}