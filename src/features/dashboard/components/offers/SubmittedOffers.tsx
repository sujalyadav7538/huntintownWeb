import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import useRouteScreen from "@/src/shared/hooks/useRouteScreen";
import AnimatedContent from "@/src/shared/components/AnimatedContent";
import { RefreshCw } from "lucide-react";
import { apiFetch } from "@/src/shared/lib/api";
import useDebounce from "@/src/shared/hooks/useDebounce";
import ExploreSearch from "@/src/features/explore/components/ExploreSearch";
import PostDetailView from "@/src/features/explore/components/PostDetailView";
import { normalizePost } from "@/src/store/postsSlice";
import type { DashboardConversation, SubmittedResponse } from "../types";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../requirements/RequirementUI";
import SubmittedOfferCard from "./SubmittedOfferCard";
import SubmittedOfferModal from "./SubmittedOfferModal";

const PAGE_SIZE = 8;
const RESPONSE_FILTERS = [
  "all",
  "pending",
  // "completed",
  // "cancelled",
] as const;

interface SubmittedOffersProps {
  onDataChange: (responses: SubmittedResponse[]) => void;
  onInitiateChat: (
    postId: string,
    conversationId?: string,
    chatMode?: "chats",
  ) => void;
}

export default function SubmittedOffers({
  onDataChange,
  onInitiateChat,
}: SubmittedOffersProps) {
  const [items, setItems] = useState<SubmittedResponse[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [filter, setFilter] =
    useState<(typeof RESPONSE_FILTERS)[number]>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const offerScreen = useRouteScreen("offer");
  const ratingScreen = useRouteScreen("ratePost");
  const requestedId = offerScreen.value ?? ratingScreen.value;
  const selected = items.find((item) =>
    offerScreen.value ? item._id === requestedId : item.postId._id === requestedId,
  );
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search.trim(), 400);
  const sentinel = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadActivity = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (!requestedId && debouncedSearch) params.set("q", debouncedSearch);
      if (!requestedId && filter !== "all") params.set("status", filter);
      const query = params.toString();
      const [activityResponse, chatsResponse] = await Promise.all([
        apiFetch(`/api/responses/my-activity${query ? `?${query}` : ""}`, {
          signal: controller.signal,
        }),
        apiFetch("/api/chat/my-chats", { signal: controller.signal }),
      ]);
      const body = await activityResponse.json();
      const chatsBody = await chatsResponse.json();
      if (!activityResponse.ok)
        throw new Error(
          body?.message || "Could not load your submitted offers.",
        );
      const chats: DashboardConversation[] = chatsResponse.ok
        ? (chatsBody.data ?? [])
        : [];
      const activity: SubmittedResponse[] = (body.data ?? [])
        .filter((item: SubmittedResponse) => item.postId)
        .map((item: SubmittedResponse) => ({
          ...item,
          conversationId: chats.find((chat) => chat.responseId === item._id)
            ?._id,
        }));
      setItems(activity);
      setVisibleCount(PAGE_SIZE);
      // Overview stats need the unfiltered list
      if (!debouncedSearch && filter === "all") onDataChange(activity);
    } catch (cause) {
      if (controller.signal.aborted) return;
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not load your submitted offers.",
      );
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, [debouncedSearch, filter, onDataChange, requestedId]);

  useEffect(() => {
    void loadActivity();
    return () => abortRef.current?.abort();
  }, [loadActivity]);

  const uniqueItems = useMemo(() => {
    const byPost = new Map<string, SubmittedResponse>();
    items.forEach((item) => {
      if (item.postId?._id) byPost.set(item.postId._id, item);
    });
    return Array.from(byPost.values());
  }, [items]);

  const filteredItems = uniqueItems;

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [uniqueItems.length]);

  useEffect(() => {
    const target = sentinel.current;
    if (!target || visibleCount >= filteredItems.length) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting)
          setVisibleCount((count) =>
            Math.min(count + PAGE_SIZE, filteredItems.length),
          );
      },
      { rootMargin: "180px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [filteredItems.length, visibleCount, requestedId]);

  let detail: React.ReactNode = null;
  if (requestedId) {
    const close = offerScreen.value ? offerScreen.close : ratingScreen.close;
    if (loading && !selected) return <LoadingState />;
    if (error || !selected) {
      return (
        <div>
          <button type="button" onClick={close} className="theme-text-primary mb-4">Back to dashboard</button>
          <ErrorState message={error || "This submitted offer is no longer available."} retry={() => void loadActivity()} />
        </div>
      );
    }
    if (ratingScreen.value) {
      detail = (
        <SubmittedOfferModal
          item={selected}
          onClose={close}
          onChat={() => onInitiateChat(selected.postId._id, selected.conversationId, "chats")}
        />
      );
    } else {
      return (
        <PostDetailView
          key={selected.postId._id}
          post={normalizePost(selected.postId)}
          hasApplied
          viewOnly
          responseLimit={10}
          onBack={close}
          backLabel="Submitted offers"
        />
      );
    }
  }

  if (requestedId) return detail;

  return (
    <section className="min-w-0">
      <AnimatedContent variant="fade" duration={0.3} className="mb-3 hidden md:block">
        <div className="hidden md:block">
          <p className="hidden text-[10px] font-bold uppercase tracking-[0.16em] text-[#FF3F3F] md:block">
            Your responses
          </p>
          <h2 className="theme-text-primary font-display text-lg font-bold md:mt-1">
            My submitted offers
          </h2>
        </div>
      </AnimatedContent>

      <div className="mb-3">
        <ExploreSearch
          searchTerm={search}
          setSearchTerm={setSearch}
          placeholder="Search your submitted offers..."
        />
      </div>

      <div className="theme-divider mb-3 flex items-center gap-2 border-b pb-2">
        <div
          className="flex min-w-0 flex-1 gap-1 overflow-x-auto scrollbar-hide"
          aria-label="Filter submitted offers"
        >
          {RESPONSE_FILTERS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`shrink-0 border-b-2 px-2.5 py-1.5 text-[11px] font-semibold capitalize transition ${filter === value ? "border-[#FF3F3F] theme-text-primary" : "theme-text-muted border-transparent hover:text-[#FF3F3F]"}`}
            >
              {value === "all" ? "All" : value}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => void loadActivity()}
          disabled={loading}
          aria-label="Refresh submitted offers"
          className="theme-icon-muted theme-hover-soft flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      <div className="md:h-[68vh] md:min-h-[420px] md:max-h-[680px] md:overflow-y-auto md:overscroll-contain md:pr-1 md:scrollbar-default">
        {loading && items.length === 0 ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} retry={() => void loadActivity()} />
        ) : filteredItems.length === 0 ? (
          <EmptyState
            text={
              debouncedSearch
                ? `No submitted offers match "${debouncedSearch}".`
                : filter === "all"
                  ? "Your responses to requirements will appear here."
                  : "No submitted offers have this response status."
            }
          />
        ) : (
          <div className="min-w-0 space-y-2">
            {filteredItems.slice(0, visibleCount).map((item, index) => (
              <AnimatedContent
                key={item.postId._id}
                variant="fade"
                revealOnScroll
                duration={0.3}
                delay={Math.min(index, 5) * 0.04}
              >
                <SubmittedOfferCard
                  item={item}
                  onExplore={() => offerScreen.open(item._id)}
                  onChat={() =>
                    onInitiateChat(item.postId._id, item.conversationId, "chats")
                  }
                />
              </AnimatedContent>
            ))}
            <div ref={sentinel} aria-hidden="true" className="h-1" />
          </div>
        )}
      </div>
      {loading && items.length > 0 && (
        <p className="theme-text-muted py-2 text-center text-xs">
          Refreshing offers…
        </p>
      )}
    </section>
  );
}
