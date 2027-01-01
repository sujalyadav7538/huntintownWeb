import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import useDebounce from "@/src/shared/hooks/useDebounce";
import { useSeo } from "@/src/shared/hooks/useSeo";
import { metaEvents } from "@/src/shared/lib/metaPixel";
import { POST_CATEGORIES } from "@/src/features/posts/lib/postForm";
import CategoryFilterRow from "../components/CategoryFilterRow";
import ExploreSearch from "../components/ExploreSearch";
import ListingGrid from "../components/ListingGrid";
import LocationPicker, {
  locateVisitor,
} from "../components/LocationPicker";
import useListings from "../hooks/useListings";
import {
  readCriteria,
  toApiQuery,
  writeCriteria,
  type ListingCriteria,
} from "../lib/criteria";

/** The address bar is the source of truth for every filter, so links and Back always work. */
export default function ExplorePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const criteria = useMemo(() => readCriteria(params), [params]);
  const [term, setTerm] = useState(criteria.q);
  const debouncedTerm = useDebounce(term.trim(), 350);
  const appliedTerm = useRef(criteria.q);
  const [locationOpen, setLocationOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const listings = useListings(toApiQuery(criteria));

  useSeo({
    title: "Explore Local Requirements",
    description:
      "Browse requirements posted by neighbours near you, from repairs and tutoring to design and events, and offer your help.",
    path: "/explore",
  });

  const update = (patch: Partial<ListingCriteria>) =>
    setParams(writeCriteria({ ...criteria, ...patch }), { replace: true });

  const applyTerm = (value: string) => {
    if (value === criteria.q) return;
    appliedTerm.current = value;
    update({ q: value });
    if (value) metaEvents.search(value, criteria.category || criteria.filter);
  };

  useEffect(() => {
    applyTerm(debouncedTerm);
  }, [debouncedTerm]);

  // Follow changes that came from a link or the Back button rather than from typing.
  useEffect(() => {
    if (criteria.q === appliedTerm.current) return;
    appliedTerm.current = criteria.q;
    setTerm(criteria.q);
  }, [criteria.q]);

  // Support opening a specific post from external navigation (e.g. map click)
  useEffect(() => {
    const state = location.state as { openPostId?: string } | null;
    if (state?.openPostId) {
      navigate(`/post/${encodeURIComponent(state.openPostId)}`, { replace: true });
    }
  }, [location.state, navigate]);

  const toggleNearby = async () => {
    setLocationError("");
    if (criteria.near) {
      update({ near: null, place: "" });
      return;
    }
    setLocating(true);
    try {
      update(await locateVisitor());
    } catch (cause) {
      setLocationError(
        cause instanceof Error ? cause.message : "We couldn't find your location.",
      );
      setLocationOpen(true);
    } finally {
      setLocating(false);
    }
  };

  const clearAll = () => {
    appliedTerm.current = "";
    setTerm("");
    setLocationError("");
    setParams({}, { replace: true });
  };

  const hasFilters = params.size > 0;

  return (
    <>
      <div className="mx-auto w-full max-w-7xl pt-3 lg:pt-6">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 px-1">
          <h1 className="theme-text-primary font-display text-xl font-bold lg:text-2xl">
            Explore
          </h1>
        </div>

        <div className="sticky top-0 z-20 -mx-2 space-y-2 bg-(--app-bg) px-2 pb-3 pt-1 sm:mx-0 sm:px-0">
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              applyTerm(term.trim());
              (document.activeElement as HTMLElement | null)?.blur();
            }}
            className="flex gap-2"
          >
            <div className="min-w-0 flex-1">
              <ExploreSearch searchTerm={term} setSearchTerm={setTerm} fullWidth />
            </div>
            <button
              type="submit"
              aria-label="Search"
              className="theme-btn-accent inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-semibold"
            >
              <Search className="h-4 w-4 sm:hidden" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </form>
          <CategoryFilterRow
            filter={criteria.filter}
            onFilterChange={(filter) => update({ filter })}
            counts={listings.counts}
            nearbyActive={Boolean(criteria.near)}
            locating={locating}
            onToggleNearby={() => void toggleNearby()}
          />
        </div>

        <div className="mb-4 grid grid-cols-2 items-start gap-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto]">
          <div className={locationOpen || criteria.near ? "col-span-2 lg:col-span-1" : ""}>
            <LocationPicker
              criteria={criteria}
              open={locationOpen}
              onOpenChange={setLocationOpen}
              onChange={(patch) => {
                setLocationError("");
                update(patch);
              }}
            />
            {locationError && (
              <p role="alert" className="mt-2 text-xs leading-5 text-red-400">
                {locationError}
              </p>
            )}
          </div>
          <select
            value={criteria.category}
            onChange={(event) => update({ category: event.target.value })}
            aria-label="Category"
            className="theme-input h-10 w-full min-w-0 rounded-xl border px-3 text-xs font-semibold"
          >
            <option value="">All categories</option>
            {POST_CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
          {hasFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="theme-text-muted h-10 justify-self-start px-2 text-xs font-semibold underline underline-offset-4"
            >
              Clear all
            </button>
          )}
        </div>

        <ListingGrid
          listings={listings}
          emptyText={
            criteria.near
              ? "Nothing within this distance yet. Widen the radius or clear a filter."
              : "Try a different word, category or location."
          }
          emptyAction={
            hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="landing-btn-secondary h-10 rounded-lg px-4 text-sm font-semibold"
              >
                Clear all filters
              </button>
            )
          }
        />
      </div>
    </>
  );
}
