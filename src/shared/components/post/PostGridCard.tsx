import {
  MapPin,
  Clock,
  IndianRupee,
  ArrowRight,
  Star,
  Shield,
} from "lucide-react";

import {
  getPostExpiryLabel,
  isPostExpired,
} from "@/src/shared/utils";
import UserAvatar from "@/src/shared/components/UserAvatar";
import { CATEGORY_COLORS } from "@/src/shared/lib/postConstants";
import UserProfileLink from "@/src/shared/components/UserProfileLink";

export interface PostCardData {
  _id?: string;
  id?: string;
  title: string;
  description: string;
  category: string;
  status: string;
  address?: string;
  budget?: string;
  timeline?: string;
  images?: string[];
  expiresAt?: string;
  responsesCount?: number;
  createdAt?: string;

  author?: {
    id?: string;
    _id?: string;
    name: string;
    // Mirrored from the user document; absent on older/partial payloads.
    rating?: number;
    trustscore?: number;
    avatar?: string;
    isGovernmentVerified?: boolean;
  };
}

interface PostGridCardProps {
  post: PostCardData;
  compact?: boolean;
  compactDetails?: boolean;

  onSelect: () => void;

  badge?: React.ReactNode;
  meta?: React.ReactNode;

  showViewButton?: boolean;
  viewButtonLabel?: string;
  expiredButtonLabel?: string;
  showViewArrow?: boolean;

  showFooter?: boolean;
  footerTitle?: string;
  activeFooterText?: string;
  expiredFooterText?: string;
}

export default function PostGridCard({
  post,
  compact = false,
  compactDetails = false,
  onSelect,
  badge,
  meta,

  showViewButton = true,
  viewButtonLabel = "View",
  expiredButtonLabel = "Expired",
  showViewArrow = true,

  showFooter = true,
  footerTitle = "Requirement",
  activeFooterText = "Open for responses",
  expiredFooterText = "No longer accepting responses",
}: PostGridCardProps) {
  const expired = post?.expiresAt ? isPostExpired(post.expiresAt) : false;

  const timeLabel = post?.expiresAt ? getPostExpiryLabel(post.expiresAt) : null;

  const accent = CATEGORY_COLORS[post?.category?.toLowerCase()] ?? "var(--app-accent)";

  return (
    <article
      className={`
        group relative flex ${
          compact
            ? compactDetails
              ? "lg:h-64"
              : "lg:h-68"
            : "lg:h-73"
        } min-w-0 cursor-pointer flex-col
        overflow-hidden rounded-2xl
        theme-post-card
        border border-white/[0.07]
        p-4
        transition-all duration-200
        hover:border-white/12
        hover:bg-[#141417]
      `}
    >
      {/* Accent */}
      <div
        className="absolute inset-x-0 top-0 h-px opacity-60"
        style={{
          background: `linear-gradient(
            90deg,
            transparent,
            ${accent},
            transparent
          )`,
        }}
      />

      {/* Header */}
      <header className="flex items-center justify-between gap-3 lg:order-0">
        {/* Author */}
        {post.author ? (
          <UserProfileLink
            userId={post.author.id ?? post.author._id}
            aria-label={`View ${post.author.name}'s profile`}
            className="flex min-w-0 items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-[#FF3F3F]"
          >
            <UserAvatar
              name={post.author.name}
              src={post.author.avatar}
              className="h-7 w-7 shrink-0 rounded-full"
              imageClassName="object-cover"
              fallbackClassName="text-xs font-semibold leading-none lg:text-base lg:leading-normal"
            />
            <span className="truncate text-[10px] font-medium text-zinc-400 hover:text-zinc-100">
              {post.author.name}
            </span>

            {post?.author?.trustscore != null && (
              <span className="shrink-0 text-[9px] text-zinc-500 flex flex-row gap-1">
                <Shield className="h-3 w-3 shrink-0 text-(--app-accent)" />
                {post?.author?.trustscore.toFixed(0)}
              </span>
            )}
          </UserProfileLink>
        ) : (
          <span />
        )}

        <div className="flex shrink-0 items-center gap-1.5">
          {post?.category && (
            <span
              className="max-w-28 truncate rounded-full border px-2 py-1 text-[8px] font-bold uppercase tracking-wider"
              style={{
                backgroundColor: `${accent}0d`,
                borderColor: `${accent}22`,
                color: accent,
              }}
            >
              {post.category}
            </span>
          )}
          {badge}
        </div>
      </header>

      {/* Title */}
      <div className="mt-3 lg:order-1 lg:mt-4">
        <h3
          className={`
            ${compactDetails ? "line-clamp-1" : "line-clamp-2"}
            text-[14px] font-semibold
            leading-[1.4]
            tracking-[-0.01em]
            text-zinc-100
            transition-colors
            group-hover:text-white
          `}
        >
          {post?.title || "Untitled requirement"}
        </h3>
      </div>

      {/* Details */}
      <div
        className={`mt-2 flex gap-1.5 lg:order-3 lg:mt-4 ${
          compactDetails
            ? "min-w-0 flex-nowrap overflow-hidden"
            : "flex-wrap"
        }`}
      >
        {post?.budget && (
          <span
            className={`
              inline-flex min-w-0 items-center gap-1.5
              rounded-lg border border-white/5.5
              bg-white/2.5
              ${compactDetails ? "flex-[0_1_auto] overflow-hidden px-1.5" : "px-2"} py-1.5
              text-[9px] text-zinc-500 lg:order-1
            `}
          >
            <IndianRupee className="h-3 w-3 shrink-0 text-emerald-700" />

            <span className={`text-zinc-400 ${compactDetails ? "min-w-0 truncate" : ""}`}>
              {post.budget}
            </span>
          </span>
        )}

        {post?.address && (
          <span
            className={`
              inline-flex min-w-0 items-center gap-1.5
              rounded-lg border border-white/5.5
              bg-white/2.5
              ${compactDetails ? "flex-[0_1_auto] overflow-hidden px-1.5" : "max-w-full px-2"} py-1.5
              text-[9px] text-zinc-500 lg:order-0
            `}
          >
            <MapPin className="h-3 w-3 shrink-0 text-zinc-600" />

            <span className="truncate">{post.address}</span>
          </span>
        )}

        {(post?.timeline || (timeLabel && !expired)) && (
          <span
            className={`
              inline-flex min-w-0 items-center gap-1.5
              rounded-lg border border-white/5.5
              bg-white/2.5
              ${compactDetails ? "flex-[0_1_auto] overflow-hidden px-1.5" : "px-2"} py-1.5
              text-[9px] text-zinc-500 lg:order-2
            `}
          >
            <Clock className="h-3 w-3 shrink-0 text-amber-600" />

            <span className="truncate">{post?.timeline || timeLabel}</span>
          </span>
        )}
      </div>

      {/* Description */}
      {post?.description && (
        <p className="mt-2 line-clamp-2 text-[10px] leading-relaxed text-zinc-600 lg:order-2">
          {post.description}
        </p>
      )}

      {/* Optional badge / meta */}
      {meta && (
        <div className="mt-3 flex items-center justify-between gap-2 lg:order-4">
          <div className="ml-auto">{meta}</div>
        </div>
      )}

      {/* Footer */}
      {showFooter && (
        <div
          className={`
            mt-3 flex items-center justify-between gap-3 lg:order-5 lg:mt-auto
            border-t border-white/5.5
            pt-3
          `}
        >
          <div className="min-w-0">
            <p className="text-[8px] uppercase tracking-[0.14em] text-zinc-700">
              {footerTitle}
            </p>

            <p className="mt-0.5 text-[9px] text-zinc-600">
              {expired ? expiredFooterText : activeFooterText}
            </p>
          </div>

          {showViewButton && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              disabled={expired}
              className="
                theme-btn-accent
                inline-flex h-8 shrink-0
                cursor-pointer
                items-center gap-1.5
                rounded-lg
                px-3
                text-[9px] font-semibold
                transition-all duration-200
                active:scale-[0.98]
                disabled:cursor-not-allowed
              "
            >
              {expired ? expiredButtonLabel : viewButtonLabel}

              {!expired && showViewArrow && <ArrowRight className="h-3 w-3" />}
            </button>
          )}
        </div>
      )}

      {/* Hover accent */}
      <div
        className="
          pointer-events-none absolute inset-x-0 bottom-0
          h-px
          bg-linear-to-r
          from-transparent
          via-[#1A63D8]/60
          to-transparent
          opacity-0
          transition-opacity
          group-hover:opacity-100
        "
      />
    </article>
  );
}
