import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Compass } from "lucide-react";
import { useAppSelector } from "@/src/store/hooks";
import { useSeo } from "@/src/shared/hooks/useSeo";
import { SITE_URL } from "@/src/shared/lib/seo";
import { isPostExpired } from "@/src/shared/utils";
import Footer from "@/src/shared/components/layout/Footer";
import PostGridCard from "@/src/shared/components/post/PostGridCard";
import type { Post } from "@/src/shared/types";
import { ListingSkeleton } from "@/src/features/explore/components/ListingGrid";
import useListings from "@/src/features/explore/hooks/useListings";
import CommunityPrinciples from "@/src/features/home/components/CommunityPrinciples";
import FulfilledStories from "@/src/features/home/components/FulfilledStories";
import HeroSection from "@/src/features/home/components/HeroSection";
import HowItWorks from "@/src/features/home/components/HowItWorks";
import TrustSystem from "@/src/features/home/components/TrustSystem";
import WhyHuntInTown from "@/src/features/home/components/WhyHuntInTown";
import { LANDING_CATEGORIES, LANDING_CITIES } from "../../../../scripts/places.mjs";

const PREVIEW_COUNT = 4;

interface HomePageProps {
  onExplore: () => void;
  onPostRequirement: () => void;
  onExplorePost: (postId: string) => void;
}

export default function HomePage({
  onExplore,
  onPostRequirement,
  onExplorePost,
}: HomePageProps) {
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const recommended = useAppSelector((s) => s.posts);
  const listings = useListings("", 50);

  // Signed-in members see their recommendations first; everyone else sees the latest.
  const preview = useMemo(() => {
    const active = isAuthenticated
      ? recommended.filter((post) => post.status === "live" && !isPostExpired(post.expiresAt))
      : [];
    return (active.length ? active : listings.posts).slice(0, PREVIEW_COUNT);
  }, [isAuthenticated, recommended, listings.posts]);

  useSeo({
    title: "Find Local Help, Offer Your Skills",
    description:
      "Post what you need and get help from people nearby in Delhi, Noida, Greater Noida, Ghaziabad and Gurugram. Free to post, zero commission.",
    path: "/",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "HuntInTown",
      url: SITE_URL || undefined,
      logo: SITE_URL ? `${SITE_URL}/logo.png` : undefined,
      areaServed: LANDING_CITIES.map((city) => city.name),
      description:
        "A local community where neighbours post what they need and people nearby offer to help.",
    },
  });

  return (
    <div className="w-full">
      <HeroSection
        listings={listings}
        onPostRequirement={onPostRequirement}
        onExplore={onExplore}
      >
        <LatestRequests
          posts={preview}
          loading={listings.loading && preview.length === 0}
          error={listings.error}
          onRetry={listings.retry}
          onSelectPost={onExplorePost}
        />
      </HeroSection>

      <div className="mx-auto max-w-7xl px-2 sm:px-6 lg:px-10">
        <HowItWorks />
        <WhyHuntInTown />
        <FulfilledStories />
        <TrustSystem />
        <CommunityPrinciples />
        <CityLinks />
      </div>

      <Footer />
    </div>
  );
}

function LatestRequests({
  posts,
  loading,
  error,
  onRetry,
  onSelectPost,
}: {
  posts: Post[];
  loading: boolean;
  error: string;
  onRetry: () => void;
  onSelectPost: (postId: string) => void;
}) {
  const grid = "grid gap-3 sm:grid-cols-2 xl:grid-cols-4";

  return (
    <section className="px-2 py-4 sm:px-6 lg:px-10" aria-labelledby="home-posts-title">
      <div className="mb-3 flex items-end justify-between gap-4 px-1">
        <h2 id="home-posts-title" className="theme-text-primary font-display text-xl font-bold">
          Local requests
        </h2>
        <Link
          to="/explore"
          className="landing-eyebrow inline-flex shrink-0 items-center gap-1 text-sm font-semibold hover:underline"
        >
          View all
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <div role="status" aria-label="Loading local requests" className={grid}>
          {Array.from({ length: PREVIEW_COUNT }).map((_, index) => (
            <ListingSkeleton key={index} />
          ))}
        </div>
      ) : posts.length > 0 ? (
        <div className={grid}>
          {posts.map((post) => (
            <PostGridCard key={post.id} post={post} onSelect={() => onSelectPost(post.id ?? post._id)} />
          ))}
        </div>
      ) : (
        <div className="theme-panel-soft flex flex-wrap items-center gap-4 rounded-xl border p-5">
          <Compass className="h-6 w-6 shrink-0 text-(--app-accent)" aria-hidden="true" />
          <p className="theme-text-secondary min-w-0 flex-1 text-sm leading-6">
            {error
              ? "Local requests couldn't be loaded."
              : "No open requests right now. Post yours and be the first."}
          </p>
          {error ? (
            <button type="button" onClick={onRetry} className="theme-btn-accent h-10 rounded-lg px-4 text-sm font-semibold">
              Try again
            </button>
          ) : (
            <Link to="/create-post" className="theme-btn-accent inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold">
              Post what you need
            </Link>
          )}
        </div>
      )}
    </section>
  );
}

function CityLinks() {
  return (
    <section className="px-2 py-5 sm:px-6 sm:py-7 lg:px-10 lg:py-9" aria-labelledby="cities-title">
      <div className="mb-3">
        <h2 id="cities-title" className="theme-text-primary text-lg font-bold sm:text-xl">
          Explore local requests
        </h2>
        <p className="theme-text-muted mt-1 text-xs">
          {LANDING_CITIES.length} cities · {LANDING_CATEGORIES.length} categories
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {LANDING_CITIES.map((city) => (
          <section key={city.slug} className="theme-panel-soft min-w-0 rounded-xl border theme-divider p-3">
            <h3 className="text-sm font-semibold">
              <Link
                to={`/explore?city=${city.slug}`}
                aria-label={`Browse all categories in ${city.name}`}
                className="theme-text-primary hover:underline"
              >
                {city.name}
              </Link>
            </h3>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {LANDING_CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    to={`/explore?city=${city.slug}&category=${category.value}`}
                    aria-label={`Explore ${category.label} in ${city.name}`}
                    className="theme-chip theme-divider inline-flex min-h-7 items-center rounded-full border px-2 py-1 text-[10px] leading-tight hover:border-(--app-accent) hover:text-(--app-accent) sm:text-xs"
                  >
                    {category.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
