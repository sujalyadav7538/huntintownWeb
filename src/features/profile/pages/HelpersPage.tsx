import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import UserAvatar from "@/src/shared/components/UserAvatar";
import ContextInfo, { TRUST_SCORE_INFO } from "@/src/shared/components/ContextInfo";
import useDebounce from "@/src/shared/hooks/useDebounce";
import { useSeo } from "@/src/shared/hooks/useSeo";
import { apiFetchJSON } from "@/src/shared/lib/api";
import ExploreSearch from "@/src/features/explore/components/ExploreSearch";
import { ListingSkeleton } from "@/src/features/explore/components/ListingGrid";
import { CITIES } from "../../../../scripts/places.mjs";

interface Helper {
  _id: string;
  name: string;
  avatar?: string;
  role?: string;
  bio?: string;
  skills: string[];
  city: string;
  rating: number;
  trustscore: number;
  completedJobs: number;
  totalReviews: number;
  averageReplyMinutes: number | null;
  isEmailVerified?: boolean;
  isPhoneVerified?: boolean;
  governmentVerificationStatus?: string;
}

const PAGE_SIZE = 12;

const formatReply = (minutes: number) =>
  minutes < 60 ? `${minutes} min` : minutes < 1440 ? `${Math.round(minutes / 60)} hr` : `${Math.round(minutes / 1440)} days`;

const verifiedDetails = (helper: Helper) =>
  [
    helper.governmentVerificationStatus === "verified" && "Government ID",
    helper.isPhoneVerified && "Phone",
    helper.isEmailVerified && "Email",
  ].filter(Boolean);

export default function HelpersPage() {
  const [params, setParams] = useSearchParams();
  const city = params.get("city") ?? "";
  const [term, setTerm] = useState(params.get("q") ?? "");
  const query = useDebounce(term.trim(), 350);
  const [state, setState] = useState<{ key: string; helpers: Helper[]; total: number; hasMore: boolean; error: string }>({
    key: "",
    helpers: [],
    total: 0,
    hasMore: false,
    error: "",
  });
  const key = `${city}|${query}`;
  // Tied to the search it belongs to, so a new search always starts at page 1.
  const [paging, setPaging] = useState({ key, page: 1 });
  const page = paging.key === key ? paging.page : 1;
  const loading = state.key !== key;

  useSeo({
    title: "Find Local Helpers",
    description:
      "Browse people offering their skills across Delhi NCR. See reviews, completed jobs and trust scores before you sign up.",
    path: "/helpers",
  });

  useEffect(() => {
    const controller = new AbortController();
    const search = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (city) search.set("city", city);
    if (query) search.set("q", query);
    apiFetchJSON<{ helpers: Helper[]; total: number; hasMore: boolean }>(
      `/api/profile/helpers?${search}`,
      { signal: controller.signal },
    )
      .then((data) =>
        setState((current) => ({
          key,
          total: data.total,
          hasMore: data.hasMore,
          error: "",
          helpers:
            page === 1
              ? data.helpers
              : [
                  ...current.helpers,
                  ...data.helpers.filter((item) => !current.helpers.some((known) => known._id === item._id)),
                ],
        })),
      )
      .catch((error: Error) => {
        if (controller.signal.aborted) return;
        setState((current) => ({
          ...current,
          key,
          helpers: page === 1 ? [] : current.helpers,
          error: error.message || "Helpers couldn't be loaded.",
        }));
      });
    return () => controller.abort();
  }, [city, key, page, query]);

  const grid = "grid gap-3 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <>
      <div className="mx-auto max-w-6xl px-2 py-6 lg:py-10">
        <h1 className="theme-text-primary font-display text-2xl font-bold sm:text-3xl">Find local helpers</h1>
        <p className="theme-text-muted mt-2 flex items-center text-sm">
          Members who have listed their skills, highest trust score first.
          <ContextInfo title="Trust score" message={TRUST_SCORE_INFO} className="" />
        </p>

        <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
          <ExploreSearch searchTerm={term} setSearchTerm={setTerm} placeholder="Skill, role or name" fullWidth />
          <select
            value={city}
            onChange={(event) =>
              setParams(event.target.value ? { city: event.target.value } : {}, { replace: true })
            }
            aria-label="City"
            className="theme-input h-10 rounded-xl border px-3 text-sm"
          >
            <option value="">All cities</option>
            {CITIES.map((item) => (
              <option key={item.slug} value={item.slug}>{item.name}</option>
            ))}
          </select>
        </div>

        <div className="mt-5">
          {loading ? (
            <div role="status" aria-label="Loading helpers" className={grid}>
              {Array.from({ length: 6 }).map((_, index) => <ListingSkeleton key={index} />)}
            </div>
          ) : state.helpers.length === 0 ? (
            <div className="py-14 text-center">
              <p className="theme-text-primary text-sm font-semibold">
                {state.error ? "Helpers couldn't be loaded" : "No helpers match yet"}
              </p>
              <p className="theme-text-muted mt-2 text-sm">
                {state.error || "Try another skill or city, or post what you need and let helpers come to you."}
              </p>
            </div>
          ) : (
            <>
              <ul className={grid}>
                {state.helpers.map((helper) => {
                  const verified = verifiedDetails(helper);
                  return (
                    <li key={helper._id}>
                      <Link
                        to={`/profile/${helper._id}`}
                        className="theme-card block h-full rounded-2xl border p-4 transition hover:border-(--app-accent)"
                      >
                        <div className="flex items-center gap-3">
                          <UserAvatar name={helper.name} src={helper.avatar} className="h-11 w-11 shrink-0 rounded-full" imageClassName="object-cover" />
                          <div className="min-w-0">
                            <p className="theme-text-primary truncate text-sm font-semibold">{helper.name}</p>
                            <p className="theme-text-muted truncate text-xs">
                              {[helper.role, helper.city].filter(Boolean).join(", ")}
                            </p>
                          </div>
                        </div>
                        <p className="mt-3 flex flex-wrap gap-1.5">
                          {helper.skills.map((skill) => (
                            <span key={skill} className="theme-chip theme-divider rounded-md border px-2 py-0.5 text-xs">{skill}</span>
                          ))}
                        </p>
                        <p className="theme-text-secondary mt-3 text-xs leading-5">
                          Trust score {Math.round(helper.trustscore)}/100
                          <br />
                          {helper.completedJobs} {helper.completedJobs === 1 ? "job" : "jobs"} completed,{" "}
                          {helper.totalReviews
                            ? `rated ${helper.rating.toFixed(1)} from ${helper.totalReviews} ${helper.totalReviews === 1 ? "review" : "reviews"}`
                            : "no reviews yet"}
                          {helper.averageReplyMinutes !== null && (
                            <>
                              <br />
                              Usually replies in {formatReply(helper.averageReplyMinutes)}
                            </>
                          )}
                          <br />
                          {verified.length ? `Verified: ${verified.join(", ")}` : "Not verified"}
                        </p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="flex flex-col items-center gap-3 py-6">
                <p className="theme-text-muted text-xs">Showing {state.helpers.length} of {state.total}</p>
                {state.error && <p role="alert" className="text-xs text-red-400">{state.error}</p>}
                {state.hasMore && (
                  <button type="button" onClick={() => setPaging({ key, page: page + 1 })} className="landing-btn-secondary h-11 rounded-xl px-6 text-sm font-semibold">
                    Load more
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
