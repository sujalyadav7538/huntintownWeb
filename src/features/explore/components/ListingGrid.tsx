import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { SearchX, WifiOff, type LucideIcon } from "lucide-react";
import PostGridCard from "@/src/shared/components/post/PostGridCard";
import type useListings from "../hooks/useListings";

interface ListingGridProps {
  listings: ReturnType<typeof useListings>;
  emptyTitle?: string;
  emptyText: string;
  emptyAction?: ReactNode;
}

const GRID_CLASS = "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

export default function ListingGrid({
  listings,
  emptyTitle = "No matching requirements",
  emptyText,
  emptyAction,
}: ListingGridProps) {
  const navigate = useNavigate();
  const { posts, total, loading, error, hasMore, loadingMore, loadMore, retry } = listings;

  if (loading) {
    return (
      <div role="status" aria-label="Loading requirements" className={GRID_CLASS}>
        {Array.from({ length: 8 }).map((_, index) => (
          <ListingSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error && posts.length === 0) {
    return (
      <Notice icon={WifiOff} title="Requirements couldn't be loaded" text={error}>
        <button
          type="button"
          onClick={retry}
          className="theme-btn-accent h-10 rounded-lg px-4 text-sm font-semibold"
        >
          Try again
        </button>
      </Notice>
    );
  }

  if (posts.length === 0) {
    return (
      <Notice icon={SearchX} title={emptyTitle} text={emptyText}>
        {emptyAction}
      </Notice>
    );
  }

  return (
    <>
      <div className={GRID_CLASS}>
        {posts.map((post) => (
          <PostGridCard
            key={post.id}
            post={post}
            onSelect={() => navigate(`/post/${encodeURIComponent(post.id ?? post._id)}`)}
          />
        ))}
      </div>
      <div className="flex flex-col items-center gap-3 py-6">
        <p className="theme-text-muted text-xs">
          Showing {posts.length} of {total}
        </p>
        {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
        {hasMore && (
          <button
            type="button"
            onClick={() => void loadMore()}
            disabled={loadingMore}
            className="landing-btn-secondary h-11 rounded-xl px-6 text-sm font-semibold disabled:opacity-60"
          >
            {loadingMore ? "Loading…" : "Load more"}
          </button>
        )}
      </div>
    </>
  );
}

export function ListingSkeleton() {
  return (
    <div
      className="theme-explore-skeleton animate-pulse space-y-3 rounded-2xl border p-4"
      aria-hidden="true"
    >
      <div className="flex items-center gap-2">
        <div className="theme-explore-skeleton-block h-7 w-7 rounded-full" />
        <div className="theme-explore-skeleton-block h-3 w-24 rounded-full" />
      </div>
      <div className="theme-explore-skeleton-block h-4 w-4/5 rounded-full" />
      <div className="theme-explore-skeleton-block h-3 w-full rounded-full opacity-80" />
      <div className="theme-explore-skeleton-block h-3 w-2/3 rounded-full opacity-80" />
      <div className="theme-explore-skeleton-block h-9 w-full rounded-lg opacity-60" />
    </div>
  );
}

function Notice({
  icon: Icon,
  title,
  text,
  children,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-60 flex-col items-center justify-center px-4 text-center">
      <Icon className="theme-icon-muted mb-3 h-7 w-7" aria-hidden="true" />
      <p className="theme-text-primary text-sm font-semibold">{title}</p>
      <p className="theme-text-muted mb-4 mt-1.5 max-w-sm text-sm leading-6">{text}</p>
      {children}
    </div>
  );
}
