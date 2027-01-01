import { useState, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, LogIn, MapPin, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useAppSelector } from "@/src/store/hooks";
import type useListings from "@/src/features/explore/hooks/useListings";
import HuntMap from "../../map/components/HuntMap";
import { CITIES } from "../../../../scripts/places.mjs";

interface HeroSectionProps {
  listings: ReturnType<typeof useListings>;
  onPostRequirement: () => void;
  onExplore: () => void;
  children: ReactNode;
}

type HeroActionsProps = Pick<
  HeroSectionProps,
  "onPostRequirement" | "onExplore"
>;

export default function HeroSection({
  listings,
  onPostRequirement,
  onExplore,
  children,
}: HeroSectionProps) {
  const [citySlug, setCitySlug] = useState("");
  const city = CITIES.find((item) => item.slug === citySlug);

  return (
    <section className="relative">
      <div
        className="hero-glow pointer-events-none absolute inset-x-0 top-0 h-120"
        aria-hidden="true"
      />
      <div className="relative z-10 grid grid-cols-1 items-center gap-4 px-2 py-4 sm:px-6 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-0 lg:px-10 lg:pt-12 lg:pb-0">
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
          <div className="flex items-end justify-between gap-3 px-1">
            <h2 id="hero-map-title" className="theme-text-primary font-display text-xl font-bold">
              See what's nearby
            </h2>
            <div className="flex items-center gap-2">
              <select
                value={citySlug}
                onChange={(event) => setCitySlug(event.target.value)}
                aria-label="Show a city on the map"
                className="theme-input h-10 rounded-lg border px-2 text-sm"
              >
                <option value="">All areas</option>
                {CITIES.map((item) => (
                  <option key={item.slug} value={item.slug}>{item.name}</option>
                ))}
              </select>
              <Link
                to={city ? `/explore?city=${city.slug}` : "/explore"}
                aria-label={city ? `Browse requests in ${city.name}` : "Browse all requests"}
                className="theme-btn-accent-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="theme-divider theme-panel relative h-72 overflow-hidden rounded-lg border shadow-lg sm:h-80 lg:h-95">
            <HuntMap
              posts={listings.posts}
              center={(city?.center as [number, number] | undefined) ?? null}
            />
          </div>
          <p aria-live="polite" className="theme-text-muted flex items-center gap-1.5 px-1 text-xs">
            <MapPin className="h-3.5 w-3.5 text-(--app-accent)" aria-hidden="true" />
            {listings.loading
              ? "Counting live listings…"
              : listings.error
                ? "Live listings couldn't be loaded"
                : `${listings.total} live ${listings.total === 1 ? "listing" : "listings"}`}
          </p>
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
        <h1 className="text-4xl font-black leading-[1.05] theme-text-primary xl:text-5xl">
          Have a problem? Ask your{" "}
          <span className="landing-eyebrow">local community.</span>
        </h1>

      <p className="text-base leading-7 theme-text-muted">
        Post what you need and get responses from people nearby. Free to post,
        zero commission. Now in Delhi, Noida, Greater Noida, Ghaziabad and Gurugram.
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
    <div>
      <div className="aspect-[1672/941] w-full" aria-hidden="true" />
      <div className="px-2 pt-4">
        <h1 className="theme-text-primary text-2xl font-black leading-tight">
          Have a problem? Ask your <span className="landing-eyebrow">local community.</span>
        </h1>
        <p className="theme-text-muted mt-2 text-sm leading-6">
          Get responses from people nearby in Delhi NCR. Free to post, zero commission.
        </p>
      </div>
      <div className="relative z-10 flex items-center justify-between gap-2 px-2 py-4">
        {isAuthenticated && currentUser ? (
          <div className="min-w-0 max-w-[62%] px-1 py-1">
            <p className="theme-text-primary truncate text-sm font-semibold">
              Hi, <span className="font-bold text-(--app-accent)">{currentUser.name}</span>
            </p>
            {address && (
              <p className="theme-text-muted mt-0.5 flex items-center gap-1 truncate text-xs">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{address}</span>
              </p>
            )}
          </div>
        ) : (
          <Link
            to="/login"
            className="theme-panel-soft theme-text-primary inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border theme-divider px-3 text-sm font-semibold shadow-sm transition hover:opacity-80"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Sign In
          </Link>
        )}
        <button
          type="button"
          onClick={onPostRequirement}
          className="theme-btn-accent inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold shadow-sm transition sm:px-4 sm:text-sm"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          Post what you need
        </button>
      </div>
    </div>
  );
}
