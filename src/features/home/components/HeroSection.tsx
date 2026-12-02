import type { Post } from "@/src/shared/types";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, LogIn, MapPin, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import AnimatedContent from "@/src/shared/components/AnimatedContent";
import { useAppSelector } from "@/src/store/hooks";
import HuntMap from "../../map/components/HuntMap";

interface HeroSectionProps {
  activePosts: Post[];
  onPostRequirement: () => void;
  onExplore: () => void;
  children: ReactNode;
}

type HeroActionsProps = Pick<
  HeroSectionProps,
  "onPostRequirement" | "onExplore"
>;

export default function HeroSection({
  activePosts,
  onPostRequirement,
  onExplore,
  children,
}: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden">
      <div
        className="hero-glow pointer-events-none absolute inset-x-0 top-0 h-120"
        aria-hidden="true"
      />

      <div className="relative grid grid-cols-1 items-center gap-4 px-2 py-4 sm:px-6 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-0 lg:px-10 lg:pt-12 lg:pb-0">
        {/* Desktop Content */}
        <div className="hidden lg:block">
          <HeroSectionDesktop
            onPostRequirement={onPostRequirement}
            onExplore={onExplore}
          />
        </div>

        {/* Mobile Content */}
        <div className="block lg:hidden">
          <HeroSectionMobile
            onPostRequirement={onPostRequirement}
          />
        </div>

        <div className="order-2 -mx-2 sm:-mx-6 lg:order-3 lg:col-span-2 lg:-mx-10 lg:mt-12">
          {children}
        </div>

        {/* Map */}
        <section
          className="order-3 space-y-2 lg:order-2 lg:space-y-3"
          aria-labelledby="hero-map-title"
        >
          <div className="flex items-end justify-between gap-4 px-1">
            <div>
              <p className="mb-1 hidden text-[11px] font-bold uppercase theme-text-muted lg:block">
                Around the neighborhood
              </p>
              <h2
                id="hero-map-title"
                className="font-display text-xl font-bold theme-text-primary"
              >
                See what's nearby
              </h2>
            </div>

            <Link
              to="/explore"
              className="landing-eyebrow inline-flex shrink-0 items-center gap-1 text-sm font-semibold hover:underline lg:hidden"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              View All
            </Link>
            <button
              type="button"
              onClick={onExplore}
              aria-label="Explore all nearby requests"
              title="Explore nearby requests"
              className="theme-btn-accent-soft hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition lg:flex"
            >
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="relative h-62.5 overflow-hidden rounded-lg border theme-divider theme-panel shadow-lg sm:h-80 lg:h-95">
            <HuntMap posts={activePosts} className="h-full rounded-lg" />

            <div className="theme-text-image pointer-events-none absolute left-3 top-3 hidden items-center gap-2 rounded-md border border-white/10 bg-black/75 px-3 py-2 text-xs font-semibold text-white shadow backdrop-blur-sm lg:inline-flex">
              <MapPin
                className="h-3.5 w-3.5 text-[#FF6B6B]"
                aria-hidden="true"
              />
              {activePosts.length} live{" "}
              {activePosts.length === 1 ? "request" : "requests"}
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}

function HeroSectionDesktop({
  onPostRequirement,
  onExplore,
}: HeroActionsProps) {
  return (
    <div className="max-w-xl space-y-6">
      <AnimatedContent variant="reveal">
        <h1 className="text-4xl font-black leading-[1.05] theme-text-primary xl:text-5xl">
          Have a problem? Ask your{" "}
          <span className="landing-eyebrow">local community.</span>
        </h1>
      </AnimatedContent>

      <p className="text-base leading-7 theme-text-muted">
        Find people nearby who can help. Post what you need, explore your
        options, and connect directly with the right people.
      </p>

      <div className="flex flex-row gap-3">
        <button
          type="button"
          onClick={onPostRequirement}
          className="theme-btn-accent inline-flex h-12 items-center gap-2 rounded-xl px-5 text-sm font-bold uppercase transition"
        >
          Post What You Need
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onExplore}
          className="landing-btn-secondary group inline-flex h-13 items-center gap-2 rounded-xl px-5 text-sm font-bold uppercase"
        >
          <img
            src="/lion.png"
            alt=""
            className="h-6 w-6 transition-transform duration-300 group-hover:scale-130"
          />
          Explore Requests
        </button>
      </div>
    </div>
  );
}

function HeroSectionMobile({
  onPostRequirement,
}: Pick<HeroSectionProps, "onPostRequirement">) {
  const { isAuthenticated, currentUser } = useAppSelector((state) => state.auth);
  const address = currentUser?.address?.trim();

  return (
    <>
      <div className="mb-3 flex items-center gap-2">
        {isAuthenticated && currentUser ? (
          <div className="min-w-0 flex-1 px-1">
            <p className="theme-text-primary truncate text-base font-semibold">
              Hi, <span className="font-bold text-(--app-accent)">{currentUser.name}</span>
            </p>
            {address && (
              <p className="theme-text-muted mt-0.5 flex items-center gap-1 text-xs">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{address}</span>
              </p>
            )}
          </div>
        ) : (
          <Link
            to="/login"
            className="theme-panel-soft theme-text-primary inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition hover:opacity-80"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Sign In
          </Link>
        )}
        <button
          type="button"
          onClick={onPostRequirement}
          className={`theme-btn-accent inline-flex h-11 items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold transition sm:text-sm ${isAuthenticated && currentUser ? "shrink-0" : "flex-[1.4]"}`}
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          Post what you need
        </button>
      </div>
      <div
        className="relative aspect-[1672/941] overflow-hidden rounded-xl bg-cover bg-center"
        style={{ backgroundImage: 'url("/hero.png")' }}
      >
        <h1 className="sr-only">Find. Connect. Get It Done.</h1>
      </div>
    </>
  );
}
