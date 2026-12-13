import { useCallback, useEffect, useRef, useState } from "react";
import useRouteScreen from "@/src/shared/hooks/useRouteScreen";
import AnimatedContent from "@/src/shared/components/AnimatedContent";
import { RefreshCw } from "lucide-react";
import { apiFetch } from "@/src/shared/lib/api";
import useDebounce from "@/src/shared/hooks/useDebounce";
import ExploreSearch from "@/src/features/explore/components/ExploreSearch";
import type { DashboardPost, PostStatus } from "../types";
import ReceivedOffersView from "./ReceivedOffersView";
import RateHelpersModal from "./RateHelpersModal";
import RequirementCard from "./RequirementCard";
import CompleteRequirementModal from "./CompleteRequirementModal";
import { EmptyState, ErrorState, LoadingState } from "./RequirementUI";

const PAGE_SIZE = 8;
const FILTERS: { value: "all" | PostStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "live", label: "Live" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "expired", label: "Expired" },
  // { value: "cancelled", label: "Cancelled" },
];

interface PublishedRequirementsProps {
  onDataChange: (posts: DashboardPost[]) => void;
  onInitiateChat: (postId: string, conversationId?: string) => void;
  onChanged: () => void;
  onUpdateStatus: (postId: string, status: PostStatus, responseIds?: string[]) => void | Promise<void>;
  onDeleteListing: (postId: string) => void | Promise<void>;
}

export default function PublishedRequirements({
  onDataChange,
  onInitiateChat,
  onChanged,
  onUpdateStatus,
  onDeleteListing,
}: PublishedRequirementsProps) {
  const [posts, setPosts] = useState<DashboardPost[]>([]);
  const [filter, setFilter] =
    useState<(typeof FILTERS)[number]["value"]>("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [completionPost, setCompletionPost] = useState<DashboardPost | null>(null);
  const postScreen = useRouteScreen("postId");
  const ratingScreen = useRouteScreen("rate");
  const requestedPostId = postScreen.value ?? ratingScreen.value;
  const selectedPost = posts.find((post) => post._id === requestedPostId);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search.trim(), 400);
  const sentinel = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadPosts = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (!requestedPostId && debouncedSearch) params.set("q", debouncedSearch);
      if (!requestedPostId && filter !== "all") params.set("status", filter);
      const query = params.toString();
      const response = await apiFetch(
        `/api/responses/received${query ? `?${query}` : ""}`,
        { signal: controller.signal },
      );
      const body = await response.json();
      if (!response.ok)
        throw new Error(body?.message || "Could not load your requirements.");
      const data: DashboardPost[] = body.data ?? [];
      setPosts(data);
      setVisibleCount(PAGE_SIZE);
      // Overview stats need the unfiltered list
      if (!debouncedSearch && filter === "all") onDataChange(data);
    } catch (cause) {
      if (controller.signal.aborted) return;
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not load your requirements.",
      );
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, [debouncedSearch, filter, onDataChange, requestedPostId]);

  useEffect(() => {
    void loadPosts();
    return () => abortRef.current?.abort();
  }, [loadPosts]);

  const filteredPosts = posts;
  const refreshRequirements = useCallback(async () => {
    await loadPosts();
    onChanged();
  }, [loadPosts, onChanged]);

  useEffect(() => {
    const target = sentinel.current;
    if (!target || visibleCount >= filteredPosts.length) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting)
          setVisibleCount((count) =>
            Math.min(count + PAGE_SIZE, filteredPosts.length),
          );
      },
      { rootMargin: "180px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [filteredPosts.length, visibleCount, requestedPostId]);

  let detail: React.ReactNode = null;
  if (requestedPostId) {
    const close = ratingScreen.value ? ratingScreen.close : postScreen.close;
    if (loading && !selectedPost) return <LoadingState />;
    if (error || !selectedPost) {
      return (
        <div>
          <button
            type="button"
            onClick={close}
            className="theme-text-primary mb-4"
          >
            Back to dashboard
          </button>
          <ErrorState
            message={error || "This requirement is no longer available."}
            retry={() => void loadPosts()}
          />
        </div>
      );
    }
    if (ratingScreen.value) {
      detail = (
        <RateHelpersModal
          postId={selectedPost._id}
          postTitle={selectedPost.title}
          onClose={ratingScreen.close}
        />
      );
    } else
      detail = (
        <ReceivedOffersView
          post={selectedPost}
          onClose={postScreen.close}
          onInitiateChat={onInitiateChat}
          onChanged={refreshRequirements}
        />
      );
  }

  if (requestedPostId) return detail;

  return (
    <section className="min-w-0">
      <AnimatedContent
        variant="fade"
        duration={0.3}
        className="mb-3 hidden md:block"
      >
        <div className="hidden md:block">
          <p className="hidden text-[10px] font-bold uppercase tracking-[0.16em] text-[#FF3F3F] md:block">
            Your listings
          </p>
          <h2 className="theme-text-primary font-display text-lg font-bold md:mt-1">
            My published requirements
          </h2>
        </div>
      </AnimatedContent>

      <div className="mb-3">
        <ExploreSearch
          searchTerm={search}
          setSearchTerm={setSearch}
          placeholder="Search your requirements..."
        />
      </div>

      <div className="theme-divider mb-3 flex items-center gap-2 border-b pb-2">
        <div
          className="flex min-w-0 flex-1 gap-1 overflow-x-auto scrollbar-hide"
          aria-label="Filter requirements"
        >
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`shrink-0 border-b-2 px-2.5 py-1.5 text-[11px] font-semibold transition ${filter === value ? "border-[#FF3F3F] theme-text-primary" : "theme-text-muted border-transparent hover:text-[#FF3F3F]"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => void loadPosts()}
          disabled={loading}
          aria-label="Refresh published requirements"
          className="theme-icon-muted theme-hover-soft flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      <div className="md:h-[68vh] md:min-h-[420px] md:max-h-[680px] md:overflow-y-auto md:overscroll-contain md:pr-1 md:scrollbar-default">
        {loading && posts.length === 0 ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} retry={() => void loadPosts()} />
        ) : filteredPosts.length === 0 ? (
          <EmptyState
            text={
              debouncedSearch
                ? `No requirements match "${debouncedSearch}".`
                : filter === "all"
                  ? "You haven’t published a requirement yet."
                  : `No ${FILTERS.find((item) => item.value === filter)?.label.toLowerCase()} requirements.`
            }
          />
        ) : (
          <div className="min-w-0 space-y-2">
            {filteredPosts.slice(0, visibleCount).map((post, index) => (
              <AnimatedContent
                key={post._id}
                variant="fade"
                revealOnScroll
                duration={0.3}
                delay={Math.min(index, 5) * 0.04}
              >
                <RequirementCard
                  post={post}
                  onExplore={() => postScreen.open(post._id)}
                  onUpdateStatus={async (status) => {
                    if (status === "completed") {
                      setCompletionPost(post);
                      return;
                    }
                    await onUpdateStatus(post._id, status);
                    await refreshRequirements();
                  }}
                  onRate={() => ratingScreen.open(post._id)}
                  onDelete={async () => {
                    await onDeleteListing(post._id);
                    await refreshRequirements();
                  }}
                />
              </AnimatedContent>
            ))}
            <div ref={sentinel} aria-hidden="true" className="h-1" />
          </div>
        )}
      </div>

      {loading && posts.length > 0 && (
        <p className="theme-text-muted py-2 text-center text-xs">
          Refreshing requirements…
        </p>
      )}
      {completionPost && (
        <CompleteRequirementModal
          post={completionPost}
          onClose={() => setCompletionPost(null)}
          onConfirm={async (responseIds) => {
            await onUpdateStatus(completionPost._id, "completed", responseIds);
            await refreshRequirements();
            setCompletionPost(null);
            if (responseIds.length > 0) ratingScreen.open(completionPost._id);
          }}
        />
      )}
    </section>
  );
}
