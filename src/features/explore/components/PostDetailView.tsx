import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  ImageOff,
  MapPin,
  Plus,
  Wallet,
  Zap,
} from "lucide-react";

import { Post, User } from "@/src/shared/types";
import {
  formatBudget,
  formatPostedAgo,
  isPostExpired,
  getPostExpiryLabel,
} from "@/src/shared/utils";
import UserAvatar from "@/src/shared/components/UserAvatar";
import { apiFetchJSON } from "@/src/shared/lib/api";
import { metaEvents } from "@/src/shared/lib/metaPixel";

import { getCategoryPresentation } from "@/src/shared/lib/postConstants";
import { loginPath } from "@/src/shared/lib/authRedirect";
import { useIsDesktop } from "@/src/shared/hooks/useBreakpoint";
import ContextInfo, { TRUST_SCORE_INFO } from "@/src/shared/components/ContextInfo";

import PostImageGallery from "@/src/features/explore/components/PostImageGallery";
import ResponsesPanel from "@/src/features/explore/components/ResponsePanel";
import { useEffect, useState, type ReactNode } from "react";
import ApplyRequirementModal from "@/src/features/explore/components/ApplyRequirementModal";
import { useAppSelector } from "@/src/store/hooks";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { notifySuccess } from "@/src/shared/components/layout/ToastProvider";

const STATUS_COLORS: Record<string, string> = {
  live: "#22c55e",
  in_progress: "#f59e0b",
  completed: "#3b82f6",
  expired: "#71717a",
  cancelled: "#ef4444",
};

interface PostDetailProps {
  post: Post;
  hasApplied?: boolean;
  viewOnly?: boolean;
  responseLimit?: number;
  onStartChat?: (responseId: string) => Promise<void>;
  startingResponseId?: string | null;
  onAcceptResponse?: (responseId: string) => Promise<void>;
  onBack: () => void;
  backLabel?: string;
  onViewProfile?: (author: Post["author"]) => void;
  onResponseSubmit?: (postId: string) => void;
}

export default function PostDetail({
  post,
  hasApplied: previouslyApplied = false,
  viewOnly = false,
  responseLimit,
  onStartChat,
  startingResponseId,
  onAcceptResponse,
  onBack,
  backLabel = "Requirements",
  onViewProfile,
  onResponseSubmit,
}: PostDetailProps) {
  const expired = post?.expiresAt ? isPostExpired(post.expiresAt) : false;
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const [params, setParams] = useSearchParams();
  const [isApplicationOpen, setIsApplicationOpen] = useState(false);
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const [hasApplied, setHasApplied] = useState(viewOnly || previouslyApplied);
  const [activityError, setActivityError] = useState("");
  const [activityLoading, setActivityLoading] = useState(isAuthenticated);
  const [profileError, setProfileError] = useState("");

  const handleViewProfile = (user: User) => {
    const userId = user?.id || user?._id;
    if (!userId) {
      setProfileError("This profile is unavailable.");
      return;
    }
    setProfileError("");
    if (onViewProfile) {
      onViewProfile(user);
    } else {
      navigate(`/profile/${encodeURIComponent(userId)}`);
    }
  };

  useEffect(() => {
    if (viewOnly) {
      setHasApplied(true);
      setActivityLoading(false);
      return;
    }
    if (!isAuthenticated) return;
    let cancelled = false;
    setActivityLoading(true);
    setActivityError("");
    apiFetchJSON<{
      data?: { postId?: string | { id?: string; _id?: string } }[];
    }>("/api/responses/my-activity")
      .then((data) => {
        if (cancelled) return;
        setHasApplied(previouslyApplied || (data.data ?? []).some((item) => {
          const id = typeof item.postId === "string"
            ? item.postId
            : item.postId?.id ?? item.postId?._id;
          return id === (post.id ?? post._id);
        }));
      })
      .catch((error: Error) => {
        if (!cancelled) setActivityError(error.message || "Could not check your submitted offers.");
      })
      .finally(() => {
        if (!cancelled) setActivityLoading(false);
      });
    return () => { cancelled = true; };
  }, [isAuthenticated, post.id, post._id, previouslyApplied, viewOnly]);

  const expiryLabel = post?.expiresAt
    ? getPostExpiryLabel(post.expiresAt)
    : null;

  // Guests who tapped Apply come back here with ?apply=1 once they have signed in.
  useEffect(() => {
    if (!isAuthenticated || viewOnly || activityLoading || !params.has("apply")) return;
    if (!hasApplied && !activityError && !expired) setIsApplicationOpen(true);
    const next = new URLSearchParams(params);
    next.delete("apply");
    setParams(next, { replace: true });
  }, [isAuthenticated, viewOnly, activityLoading, hasApplied, activityError, expired, params, setParams]);

  const handleSubmitResponse = async ({
    postId,
    message,
    answers,
  }: {
    postId: string;
    message: string;
    answers: { question: string; answer: string }[];
  }): Promise<void> => {
    await apiFetchJSON("/api/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        postId,
        message,
        answers,
      }),
    });

    setHasApplied(true);
    metaEvents.responseSent(postId);
    onResponseSubmit?.(postId);
    notifySuccess(
      "Your offer was submitted successfully. Track its status on your Dashboard.",
      {
        label: "Go to dashboard",
        onClick: () => navigate("/dashboard?view=submitted"),
      },
    );
  };

  const handleResponseOpen = () => {
    if (viewOnly || hasApplied || activityLoading || activityError) return;

    if (isAuthenticated) {
      setIsApplicationOpen(true);
    } else {
      navigate(loginPath(`/post/${post.id ?? post._id}?apply=1`, "respond"), {
        state: { listingTitle: post.title },
      });
    }
  };

  const applyButton = (
    <button
      type="button"
      onClick={handleResponseOpen}
      disabled={expired || hasApplied || activityLoading || Boolean(activityError)}
      className="theme-btn-accent flex h-12 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
    >
      {hasApplied ? <BadgeCheck className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      {hasApplied
        ? "Applied"
        : expired
          ? "No longer accepting responses"
          : post.type === "offer_help"
            ? "Respond to this offer"
            : "Apply for this requirement"}
    </button>
  );

  return (
    <div className={`relative flex min-h-0 w-full flex-col theme-page-shell ${viewOnly ? "" : "h-full"}`}>
      {activityError && <p role="alert" className="px-4 py-2 text-sm text-red-400">{activityError}</p>}
      {profileError && <p role="alert" className="px-4 py-2 text-sm text-red-400">{profileError}</p>}
      <div className={viewOnly ? "min-w-0" : "min-h-0 flex-1 overflow-y-auto overscroll-contain"}>
        <div className="mx-auto grid w-full max-w-7xl items-start px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <PostPanel
            post={post}
            onBack={onBack}
            backLabel={backLabel}
            onViewProfile={handleViewProfile}
            expired={expired}
            expiryLabel={expiryLabel}
            viewOnly={viewOnly}
            applyAction={viewOnly || !isDesktop ? null : applyButton}
          />
          <div className="theme-divider min-w-0 border-t py-5 lg:border-l lg:border-t-0 lg:py-6 lg:pl-5">
            <ResponsesPanel
              post={post}
              onViewProfile={handleViewProfile}
              responseLimit={responseLimit}
              onStartChat={onStartChat}
              startingResponseId={startingResponseId}
              onAcceptResponse={onAcceptResponse}
              showApplyAction={false}
              scrollable={false}
            />
          </div>
        </div>
      </div>
      {!viewOnly && !isDesktop && (
        <div className="theme-divider shrink-0 border-t bg-(--app-bg) px-4 pt-3 pb-[max(0.75rem,var(--safe-bottom))] sm:px-6">
          {applyButton}
        </div>
      )}
      <ApplyRequirementModal
        isOpen={isApplicationOpen}
        post={post}
        onClose={() => setIsApplicationOpen(false)}
        onSubmit={handleSubmitResponse}
      />
    </div>
  );
}
interface PostPanelProps {
  post: Post;
  onBack: () => void;
  backLabel: string;
  onViewProfile: (user: User) => void;
  expired: boolean;
  expiryLabel: string | null;
  viewOnly: boolean;
  applyAction: ReactNode;
}

function PostPanel({
  post,
  onBack,
  backLabel,
  onViewProfile,
  expired,
  expiryLabel,
  viewOnly,
  applyAction,
}: PostPanelProps) {
  const { label: categoryLabel, color: accent } = getCategoryPresentation(post.category ?? "");
  const postedAgo = formatPostedAgo(post.createdAt);
  const trustScore = post.author.trustscore;
  const statusColor = STATUS_COLORS[post.status] ?? "#71717a";
  const facts = [
    { label: "Location", value: post.address || "Not specified", icon: MapPin },
    { label: "Budget", value: formatBudget(post.budget), icon: Wallet },
    { label: "Timeline", value: post.timeline || "Flexible", icon: Clock },
  ];

  return (
    <section className="min-w-0 py-3 lg:py-6 lg:pr-8">
      <button
        type="button"
        onClick={onBack}
        className="theme-text-muted inline-flex min-h-9 items-center gap-1.5 text-xs font-medium hover:text-(--app-text)"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {backLabel}
      </button>

      <div className="mt-3 flex items-center justify-between gap-3 lg:mt-5">
        <button
          type="button"
          onClick={() => onViewProfile(post.author)}
          className="flex min-w-0 items-center gap-3 text-left"
        >
          <UserAvatar
            name={post.author.name}
            src={post.author.avatar}
            className="h-10 w-10 shrink-0 rounded-full"
            imageClassName="object-cover"
          />
          <span className="min-w-0">
            <span className="theme-text-primary block truncate text-sm font-semibold hover:underline">
              {post.author.name}
            </span>
            <span className="theme-text-muted block text-xs">
              {postedAgo ? `Posted ${postedAgo}` : "Requester"}
            </span>
          </span>
        </button>
        {trustScore != null && (
          <span className="theme-text-muted flex shrink-0 items-center text-xs">
            Trust score {trustScore.toFixed(0)}/100
            <ContextInfo title="Trust score" message={TRUST_SCORE_INFO} className="" />
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs font-semibold">
        {post.category && (
          <span
            className="rounded-md border px-2.5 py-1"
            style={{
              backgroundColor: `color-mix(in srgb, ${accent} 8%, transparent)`,
              borderColor: `color-mix(in srgb, ${accent} 25%, transparent)`,
              color: `color-mix(in srgb, ${accent} 72%, var(--app-text))`,
            }}
          >
            {categoryLabel}
          </span>
        )}
        {post.type === "offer_help" && (
          <span className="rounded-md bg-emerald-500/10 px-2.5 py-1 text-emerald-400">
            Offering a service
          </span>
        )}
        <span className="theme-chip theme-divider inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 capitalize">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: expired ? STATUS_COLORS.expired : statusColor }}
            aria-hidden="true"
          />
          {expired ? "Expired" : post.status?.replace("_", " ")}
        </span>
        {post.isUrgent && !expired && (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2.5 py-1 text-amber-400">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            Urgent
          </span>
        )}
        {!expired && expiryLabel && (
          <span className="theme-text-muted px-1 font-normal">{expiryLabel}</span>
        )}
      </div>

      <h1 className="theme-text-primary mt-4 wrap-anywhere text-2xl font-semibold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
        {post.title}
      </h1>
      <p className="theme-text-secondary mt-4 max-w-3xl wrap-anywhere whitespace-pre-wrap text-sm leading-7">
        {post.description}
      </p>

      <dl className="theme-divider mt-6 grid max-w-3xl gap-4 border-y py-4 sm:grid-cols-3">
        {facts.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex min-w-0 items-start gap-2.5">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-(--app-accent)" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="theme-text-muted text-xs">{label}</dt>
              <dd className="theme-text-primary mt-0.5 wrap-anywhere text-sm font-medium">{value}</dd>
            </div>
          </div>
        ))}
      </dl>

      {applyAction && <div className="mt-5 hidden max-w-xs lg:block">{applyAction}</div>}

      <div className="mt-6 max-w-3xl">
        {post.images?.length ? (
          <PostImageGallery images={post.images} />
        ) : (
          !viewOnly && (
            <div
              className="flex items-center gap-4 rounded-2xl border p-5"
              style={{
                backgroundColor: `color-mix(in srgb, ${accent} 7%, var(--app-surface))`,
                borderColor: `color-mix(in srgb, ${accent} 20%, transparent)`,
              }}
            >
              <ImageOff className="h-7 w-7 shrink-0" style={{ color: accent }} aria-hidden="true" />
              <p className="theme-text-secondary text-sm leading-6">
                No photos were added. Ask {post.author.name.split(" ")[0]} for details in your response.
              </p>
            </div>
          )
        )}
      </div>

      <p className="theme-text-muted mt-5 max-w-3xl text-xs leading-5">
        HuntInTown does not check every listing. Agree the scope and price in chat before
        starting.{" "}
        <Link to="/safety#safety-tips" className="underline underline-offset-2">Safety tips</Link>
      </p>
    </section>
  );
}
