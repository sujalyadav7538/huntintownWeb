import { Link, Navigate, useParams } from "react-router-dom";
import { useSeo } from "@/src/shared/hooks/useSeo";
import { absoluteUrl } from "@/src/shared/lib/seo";
import ListingGrid from "@/src/features/explore/components/ListingGrid";
import useListings from "@/src/features/explore/hooks/useListings";
import { LANDING_CATEGORIES, LANDING_CITIES } from "../../../../scripts/places.mjs";
import HowItWorks from "../components/HowItWorks";

type City = (typeof LANDING_CITIES)[number];
type Category = (typeof LANDING_CATEGORIES)[number];

/** /local, /local/:city and /local/:city/:category */
export default function LocalPage() {
  const { city: citySlug, category: categorySlug } = useParams();
  const city = LANDING_CITIES.find((item) => item.slug === citySlug);
  const category = LANDING_CATEGORIES.find((item) => item.slug === categorySlug);

  if (!citySlug) return <LocalIndex />;
  if (!city) return <Navigate to="/local" replace />;
  if (categorySlug && !category) return <Navigate to={`/local/${city.slug}`} replace />;
  return <CityPage city={city} category={category} />;
}

function LocalIndex() {
  useSeo({
    title: "Local Help in Delhi NCR",
    description:
      "Find local help in Delhi, Noida, Greater Noida, Ghaziabad and Gurugram: home services, tutors, repairs, business support and personal help.",
    path: "/local",
  });

  return (
    <>
      <div className="mx-auto max-w-5xl px-3 py-6 lg:py-14">
        <h1 className="theme-text-primary font-display text-3xl font-bold sm:text-4xl">
          Local help in Delhi NCR
        </h1>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {LANDING_CITIES.map((city) => (
            <section key={city.slug}>
              <h2 className="text-lg font-bold">
                <Link to={`/local/${city.slug}`} className="theme-text-primary hover:underline">{city.name}</Link>
              </h2>
              <CategoryLinks city={city} />
            </section>
          ))}
        </div>
      </div>
    </>
  );
}

function CategoryLinks({ city, current }: { city: City; current?: Category }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-2">
      {LANDING_CATEGORIES.filter((item) => item.slug !== current?.slug).map((item) => (
        <li key={item.slug}>
          <Link
            to={`/local/${city.slug}/${item.slug}`}
            className="theme-chip theme-divider inline-flex h-9 items-center rounded-full border px-3 text-xs font-semibold"
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function CityPage({ city, category }: { city: City; category?: Category }) {
  const path = `/local/${city.slug}${category ? `/${category.slug}` : ""}`;
  const query = new URLSearchParams({
    city: city.slug,
    ...(category ? { category: category.value } : {}),
  }).toString();
  const listings = useListings(query);
  const title = `${category?.label ?? "Local Help"} in ${city.name}`;
  const examples = category?.examples ?? "home services, tutors, repairs and everyday tasks";

  useSeo({
    title,
    description: `Find ${examples} in ${city.name}. See live local requests, or post what you need for free and hear from people nearby. Zero commission.`,
    path,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: "Delhi NCR", path: "/local" },
        { name: city.name, path: `/local/${city.slug}` },
        ...(category ? [{ name: category.label, path }] : []),
      ].map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: absoluteUrl(item.path),
      })),
    },
  });

  return (
    <>
      <div className="mx-auto max-w-7xl px-2 py-6 lg:py-10">
        <nav aria-label="Breadcrumb" className="theme-text-muted text-xs">
          <Link to="/local" className="hover:underline">Delhi NCR</Link>
          {category && (
            <>
              {" / "}
              <Link to={`/local/${city.slug}`} className="hover:underline">{city.name}</Link>
            </>
          )}
        </nav>
        <h1 className="theme-text-primary mt-2 font-display text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="theme-text-secondary mt-3 max-w-2xl text-base leading-7">
          Looking for {examples} in {city.name}? Post what you need for free and people nearby can respond.
          You agree the price directly, with zero commission.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/create-post" className="theme-btn-accent inline-flex h-12 items-center rounded-xl px-5 text-sm font-semibold">
            Post what you need
          </Link>
          <Link to={`/explore?${query}`} className="landing-btn-secondary inline-flex h-12 items-center rounded-xl px-5 text-sm font-semibold">
            Search in {city.name}
          </Link>
        </div>

        <h2 className="theme-text-primary mb-4 mt-10 text-xl font-bold">
          Open requests in {city.name}
        </h2>
        <ListingGrid
          listings={listings}
          emptyTitle={`Nothing open in ${city.name} right now`}
          emptyText="Post what you need and be the first people nearby will see."
        />

        <h2 className="theme-text-primary text-xl font-bold">
          {category ? `More in ${city.name}` : `Browse ${city.name} by category`}
        </h2>
        <CategoryLinks city={city} current={category} />

        <HowItWorks />
      </div>
    </>
  );
}
