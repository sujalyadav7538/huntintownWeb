import { useCallback, useEffect, useRef, useState } from "react";
import { apiFetchJSON } from "@/src/shared/lib/api";
import type { Post } from "@/src/shared/types";
import { normalizePost } from "@/src/store/postsSlice";
import { useAppSelector } from "@/src/store/hooks";

export type ListingCounts = Record<"all" | "urgent" | "trending" | "premium" | "offers", number>;

interface ListingPage {
  posts: Post[];
  total: number;
  hasMore: boolean;
  counts: ListingCounts | null;
}

interface ListingState extends ListingPage {
  key: string;
  page: number;
  error: string;
}

const EMPTY: ListingState = {
  key: "",
  page: 0,
  posts: [],
  total: 0,
  hasMore: false,
  counts: null,
  error: "",
};

async function fetchListings(
  query: string,
  page: number,
  limit: number,
  signal: AbortSignal,
): Promise<ListingPage> {
  const params = new URLSearchParams(query);
  params.set("page", String(page));
  params.set("limit", String(limit));
  const data = await apiFetchJSON<{
    posts: unknown[];
    total: number;
    hasMore: boolean;
    counts?: ListingCounts;
  }>(`/api/posts/search?${params}`, { signal });
  return {
    posts: data.posts.map(normalizePost),
    total: data.total,
    hasMore: data.hasMore,
    counts: data.counts ?? null,
  };
}

/**
 * The one source of listings and counts for Explore, the homepage and city pages.
 * `loading` stays true until this exact query has answered, so callers never
 * render a zero count or empty state for a request still in flight.
 */
export default function useListings(query: string, limit = 12) {
  const userId = useAppSelector((state) => state.auth.currentUser?._id ?? "guest");
  const [attempt, setAttempt] = useState(0);
  const key = `${userId}|${limit}|${attempt}|${query}`;
  const [state, setState] = useState<ListingState>(EMPTY);
  const [loadingMore, setLoadingMore] = useState(false);
  const moreRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingMore(false);
    fetchListings(query, 1, limit, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setState({ ...result, key, page: 1, error: "" });
      })
      .catch((error: Error) => {
        if (controller.signal.aborted) return;
        setState({ ...EMPTY, key, error: error.message || "Could not load requirements." });
      });
    return () => {
      controller.abort();
      moreRequest.current?.abort();
    };
  }, [key, query, limit]);

  const loadMore = useCallback(async () => {
    if (state.key !== key || !state.hasMore || loadingMore) return;
    const controller = new AbortController();
    moreRequest.current = controller;
    setLoadingMore(true);
    try {
      const result = await fetchListings(query, state.page + 1, limit, controller.signal);
      if (controller.signal.aborted) return;
      setState((current) => {
        if (current.key !== key) return current;
        const seen = new Set(current.posts.map((post) => post.id));
        return {
          ...current,
          posts: [...current.posts, ...result.posts.filter((post) => !seen.has(post.id))],
          hasMore: result.hasMore,
          total: result.total,
          page: current.page + 1,
          error: "",
        };
      });
    } catch {
      if (!controller.signal.aborted) {
        setState((current) => ({ ...current, error: "Could not load more. Please try again." }));
      }
    } finally {
      if (!controller.signal.aborted) setLoadingMore(false);
    }
  }, [key, limit, loadingMore, query, state.hasMore, state.key, state.page]);

  const loading = state.key !== key;
  return {
    loading,
    posts: loading ? [] : state.posts,
    total: loading ? 0 : state.total,
    hasMore: !loading && state.hasMore,
    // Keep the previous counts on screen while refreshing so the chips do not jump.
    counts: state.counts,
    error: loading ? "" : state.error,
    loadingMore,
    loadMore,
    retry: () => setAttempt((value) => value + 1),
  };
}
