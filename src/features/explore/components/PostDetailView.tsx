import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  IndianRupee,
  MapPin,
  Plus,
  Zap,
} from "lucide-react";

import { Post, User } from "@/src/shared/types";
import {
  isPostExpired,
  getPostExpiryLabel,
} from "@/src/shared/utils";
import UserAvatar from "@/src/shared/components/UserAvatar";
import { apiFetchJSON } from "@/src/shared/lib/api";
import { metaEvents } from "@/src/shared/lib/metaPixel";

import { CATEGORY_COLORS } from "@/src/shared/lib/postConstants";

import PostImageGallery from "@/src/features/explore/components/PostImageGallery";
import ResponsesPanel from "@/src/features/explore/components/ResponsePanel";
import { useEffect, useState } from "react";
import ApplyRequirementModal from "@/src/features/explore/components/ApplyRequirementModal";
import { useAppSelector } from "@/src/store/hooks";
import { useNavigate } from "react-router-dom";
import { notifySuccess } from "@/src/shared/components/layout/ToastProvider";

const STATUS_DOT: Record<string, string> = {
  live: "bg-emerald-500",
  in_progress: "bg-yellow-500",
  completed: "bg-blue-500",
  expired: "bg-zinc-600",
  cancelled: "bg-red-700",
};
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
  onBack,
  backLabel = "Requirements",
  onViewProfile,
  onResponseSubmit,
}: PostDetailProps) {
  const expired = post?.expiresAt ? isPostExpired(post.expiresAt) : false;
  const navigate = useNavigate();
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

  const accent = CATEGORY_COLORS[post?.category?.toLowerCase()] ?? "#FF3F3F";

  const isUrgent =
    post?.title?.toLowerCase().includes("urgent") ||
    post?.description?.toLowerCase().includes("urgent");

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
      navigate("/login");
    }
  };

  return (
    <div className={`relative flex min-h-0 w-full flex-col theme-page-shell ${viewOnly ? "wrap-anywhere" : "h-full"}`}>
      {activityError && <p role="alert" className="px-4 py-2 text-sm text-red-400">{activityError}</p>}
      {profileError && <p role="alert" className="px-4 py-2 text-sm text-red-400">{profileError}</p>}
      <div className={viewOnly ? "min-w-0" : "min-h-0 flex-1 overflow-hidden"}>
        <div
          className={`mx-auto w-full max-w-7xl ${viewOnly ? "" : "h-full"} ${
            viewOnly ? "px-1 sm:px-6" : "px-4 sm:px-6"
          }`}
        >
          <div className={`grid min-h-0 ${viewOnly ? "items-start" : "h-full"} lg:grid-cols-[minmax(0,1fr)_360px]`}>
            {/* Left - Desktop */}
            <LeftPanelDesktop
              post={post}
              onBack={onBack}
              backLabel={backLabel}
              onViewProfile={handleViewProfile}
              onApply={handleResponseOpen}
              expired={expired}
              hasApplied={hasApplied}
              applicationUnavailable={activityLoading || Boolean(activityError)}
              isUrgent={isUrgent}
              accent={accent}
              expiryLabel={expiryLabel}
              viewOnly={viewOnly}
            />

            {/* Left - Mobile */}
            <LeftPanelMobile
              post={post}
              onBack={onBack}
              backLabel={backLabel}
              onViewProfile={handleViewProfile}
              onApply={handleResponseOpen}
              expired={expired}
              hasApplied={hasApplied}
              applicationUnavailable={activityLoading || Boolean(activityError)}
              isUrgent={isUrgent}
              accent={accent}
              expiryLabel={expiryLabel}
              viewOnly={viewOnly}
              responseLimit={responseLimit}
              onStartChat={onStartChat}
              startingResponseId={startingResponseId}
            />

            {/* Right - Desktop Responses */}
            <aside className="hidden min-h-0 min-w-0 border-l border-white/5.5 lg:flex lg:w-90 lg:flex-col lg:py-6 lg:pl-4">
              <ResponsesPanel
                post={post}
                hasApplied={hasApplied}
                applicationUnavailable={activityLoading || Boolean(activityError)}
                onViewProfile={handleViewProfile}
                onApply={handleResponseOpen}
                responseLimit={responseLimit}
                onStartChat={onStartChat}
                startingResponseId={startingResponseId}
                showApplyAction={!viewOnly}
                scrollable={!viewOnly}
              />
            </aside>
          </div>
        </div>

      </div>
      {!viewOnly && (
        <footer className="shrink-0 border-t border-white/10 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] theme-page-shell sm:px-6 lg:hidden">
          <button
            type="button"
            onClick={handleResponseOpen}
            disabled={expired || hasApplied || activityLoading || Boolean(activityError)}
            className="theme-btn-accent flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 sm:ml-auto sm:max-w-sm"
          >
            {hasApplied ? <BadgeCheck className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {hasApplied ? "Applied" : expired ? "Requirement Expired" : "Apply for Requirement"}
          </button>
        </footer>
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
interface LeftPanelProps {
  post: Post;
  onBack: () => void;
  backLabel: string;
  onViewProfile?: (user: User) => void;
  onApply: () => void;
  expired: boolean;
  hasApplied: boolean;
  applicationUnavailable: boolean;
  isUrgent: boolean;
  accent: string;
  expiryLabel?: string;
  viewOnly?: boolean;
  responseLimit?: number;
  onStartChat?: (responseId: string) => Promise<void>;
  startingResponseId?: string | null;
}

function LeftPanelDesktop({
  post,
  onBack,
  backLabel,
  onViewProfile,
  expired,
  isUrgent,
  accent,
  expiryLabel,
  viewOnly = false,
}: LeftPanelProps) {
  const postedDate = post?.createdAt
    ? new Date(post.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      })
    : "Just now";

  return (
    <main className={`hidden min-h-0 min-w-0 lg:block lg:py-6 lg:pr-8 ${viewOnly ? "" : "overflow-y-auto scrollbar-hide"}`}>
      {/* Header */}
      <div className="flex items-center">
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 transition-colors hover:-translate-x-0.5 hover:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform" />
          {backLabel}
        </button>
      </div>

      {/* Content */}
      <section className="mt-7 max-w-4xl">
        {/* Author */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onViewProfile?.(post.author)}
            className="group flex min-w-0 items-center gap-3 text-left"
          >
            <UserAvatar
              name={post.author.name}
              src={post.author.avatar}
              className="h-10 w-10 shrink-0 rounded-full"
              imageClassName="object-cover"
            />

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-[14px] font-semibold text-zinc-100 group-hover:text-white">
                  {post.author.name}
                </p>

                {post.author.isGovernmentVerified && (
                  <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                )}
              </div>

              <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                {post.address || "Location not specified"}
              </p>
            </div>
          </button>

          <span className="shrink-0 text-[10px] text-zinc-600">
            {postedDate}
          </span>
        </div>

        {/* Status */}
        <div className="mt-6 flex flex-wrap items-center gap-1.5">
          {post.category && (
            <span
              className="rounded-md border px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide"
              style={{
                backgroundColor: `${accent}10`,
                borderColor: `${accent}25`,
                color: accent,
              }}
            >
              {post.category}
            </span>
          )}

          <span
            className="inline-flex items-center gap-1.5 rounded-md border border-white/8 bg-white/[0.025] px-2.5 py-1 text-[9px] font-medium capitalize"
            style={{
              color: STATUS_COLORS[post.status] ?? "#71717a",
            }}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                STATUS_DOT[post.status] ?? "bg-zinc-600"
              }`}
            />

            {post.status?.replace("_", " ")}
          </span>

          {isUrgent && !expired && (
            <span className="rounded-md bg-[#FF3F3F]/8 px-2.5 py-1 text-[9px] font-semibold text-[#ff6565]">
              I need help
            </span>
          )}

          {expired && post.status !== "expired" && (
            <span className="rounded-md bg-white/[0.04] px-2.5 py-1 text-[9px] text-zinc-600">
              Expired
            </span>
          )}
        </div>

        {/* Title */}
        <div className="mt-7">
          <h1 className="max-w-4xl wrap-anywhere text-[38px] font-semibold leading-[1.12] tracking-[-0.03em] text-zinc-100">
            {post.title}
          </h1>
        </div>

        {/* Description */}
        <div className="mt-5 max-w-3xl">
          <p className="wrap-anywhere whitespace-pre-wrap text-[14px] leading-7 text-zinc-400">
            {post.description}
          </p>
        </div>

        {/* Requirement Info */}
        <div className="mt-8 grid max-w-3xl grid-cols-3 divide-x divide-white/8 border-y border-white/8 py-5">
          {/* Location */}
          <div className="min-w-0 pr-6">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-zinc-600">
              Location
            </p>

            <p className={`mt-2 text-[12px] font-medium text-zinc-300 ${viewOnly ? "wrap-anywhere" : "truncate"}`}>
              {post.address || "Not specified"}
            </p>
          </div>

          {/* Budget */}
          <div className="min-w-0 px-6">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-zinc-600">
              Budget
            </p>

            <p className={`mt-2 text-[12px] font-medium text-zinc-300 ${viewOnly ? "wrap-anywhere" : "truncate"}`}>
              {post.budget || "Negotiable"}
            </p>
          </div>

          {/* Timeline */}
          <div className="min-w-0 pl-6">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-zinc-600">
              Timeline
            </p>

            <p className={`mt-2 text-[12px] font-medium text-zinc-300 ${viewOnly ? "wrap-anywhere" : "truncate"}`}>
              {post.timeline || expiryLabel || "Not specified"}
            </p>
          </div>
        </div>

        {/* Trust */}
        <div className="mt-6 flex flex-wrap items-center gap-2 text-[10px] text-zinc-600">
          <span className="font-medium text-zinc-500">
            Posted on HuntInTown
          </span>

          <span>•</span>
          <span>Safe</span>

          <span>•</span>
          <span>Trusted</span>

          <span>•</span>
          <span>Verified</span>
        </div>

        {/* Attachments */}
        {post.images?.length > 0 && (
          <div className="mt-8 max-w-3xl">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-zinc-600">
                Attachments
              </p>

              <span className="text-[9px] text-zinc-600">
                {post.images.length}{" "}
                {post.images.length === 1 ? "image" : "images"}
              </span>
            </div>

            <PostImageGallery images={post.images} />
          </div>
        )}
      </section>
    </main>
  );
}

function LeftPanelMobile({
  post,
  onBack,
  backLabel,
  onViewProfile,
  onApply,
  expired,
  hasApplied,
  applicationUnavailable,
  isUrgent,
  accent,
  expiryLabel,
  viewOnly = false,
  responseLimit,
  onStartChat,
  startingResponseId,
}: LeftPanelProps) {
  const postedDate = post?.createdAt
    ? new Date(post.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      })
    : "Just now";

  return (
    <main className={`min-h-0 min-w-0 py-3 lg:hidden ${viewOnly ? "" : "overflow-y-auto scrollbar-hide"}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 transition-colors hover:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {backLabel}
        </button>

      </div>

      {/* Content */}
      <section className="mt-4">
        {/* Author */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onViewProfile?.(post.author)}
            className="group flex min-w-0 items-center gap-2.5 text-left"
          >
            <UserAvatar
              name={post.author.name}
              src={post.author.avatar}
              className="h-9 w-9 shrink-0 rounded-full"
              imageClassName="object-cover"
            />

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-[13px] font-semibold text-zinc-100 group-hover:text-white">
                  {post.author.name}
                </p>

                {post.author.isGovernmentVerified && (
                  <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                )}
              </div>

              <p className="truncate text-[10px] text-zinc-500">
                {post.address || "Location not specified"}
              </p>
            </div>
          </button>

          <span className="shrink-0 text-[10px] text-zinc-600">
            {postedDate}
          </span>
        </div>

        {/* Status */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {post.category && (
            <span
              className="rounded-md border px-2 py-1 text-[9px] font-bold uppercase tracking-wide"
              style={{
                backgroundColor: `${accent}10`,
                borderColor: `${accent}25`,
                color: accent,
              }}
            >
              {post.category}
            </span>
          )}

          <span
            className="inline-flex items-center gap-1.5 rounded-md border border-white/8 bg-white/[0.025] px-2 py-1 text-[9px] font-medium capitalize text-zinc-400"
            style={{
              color: STATUS_COLORS[post.status] ?? "#71717a",
            }}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                STATUS_DOT[post.status] ?? "bg-zinc-600"
              }`}
            />

            {post.status?.replace("_", " ")}
          </span>

          {isUrgent && !expired && (
            <span className="rounded-md bg-[#FF3F3F]/8 px-2 py-1 text-[9px] font-semibold text-[#ff6565]">
              I need help
            </span>
          )}

          {expired && post.status !== "expired" && (
            <span className="rounded-md bg-white/[0.04] px-2 py-1 text-[9px] text-zinc-600">
              Expired
            </span>
          )}
        </div>

        {/* Title */}
        <div className="mt-4">
          <h1 className="wrap-anywhere text-[27px] font-semibold leading-[1.15] tracking-[-0.025em] text-zinc-100">
            {post.title}
          </h1>
        </div>

        {/* Description */}
        <div className="mt-4">
          <p className="wrap-anywhere whitespace-pre-wrap text-[13px] leading-6 text-zinc-400">
            {post.description}
          </p>
        </div>

        {/* Requirement Info */}
        <div className="mt-4 grid grid-cols-3 divide-x divide-white/8 border-y border-white/8 py-3">
          {/* Location */}
          <div className="min-w-0 pr-3">
            <p className="text-[9px] font-semibold uppercase tracking-wider text-zinc-600">
              Location
            </p>

            <p className={`mt-1.5 text-[11px] font-medium text-zinc-300 ${viewOnly ? "wrap-anywhere" : "truncate"}`}>
              {post.address || "Not specified"}
            </p>
          </div>

          {/* Budget */}
          <div className="min-w-0 px-3">
            <p className="text-[9px] font-semibold uppercase tracking-wider text-zinc-600">
              Budget
            </p>

            <p className={`mt-1.5 text-[11px] font-medium text-zinc-300 ${viewOnly ? "wrap-anywhere" : "truncate"}`}>
              {post.budget || "Negotiable"}
            </p>
          </div>

          {/* Timeline */}
          <div className="min-w-0 pl-3">
            <p className="text-[9px] font-semibold uppercase tracking-wider text-zinc-600">
              Timeline
            </p>

            <p className={`mt-1.5 text-[11px] font-medium text-zinc-300 ${viewOnly ? "wrap-anywhere" : "truncate"}`}>
              {post.timeline || expiryLabel || "Not specified"}
            </p>
          </div>
        </div>

        {/* Trust */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[9px] text-zinc-600">
          <span className="text-zinc-500">Posted on HuntInTown</span>
          <span>•</span>
          <span>Safe</span>
          <span>•</span>
          <span>Trusted</span>
          <span>•</span>
          <span>Verified</span>
        </div>

        {/* Attachments */}
        {post.images?.length > 0 && (
          <div className="mt-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-zinc-600">
                Attachments
              </p>

              <span className="text-[9px] text-zinc-600">
                {post.images.length}{" "}
                {post.images.length === 1 ? "image" : "images"}
              </span>
            </div>

            <PostImageGallery images={post.images} />
          </div>
        )}

        {/* Responses */}
        <div className="mt-5 border-t border-white/8 pt-4">
          <ResponsesPanel
            post={post}
            hasApplied={hasApplied}
            applicationUnavailable={applicationUnavailable}
            onViewProfile={onViewProfile}
            onApply={onApply}
            responseLimit={responseLimit}
            onStartChat={onStartChat}
            startingResponseId={startingResponseId}
            showApplyAction={!viewOnly}
            scrollable={!viewOnly}
          />
        </div>
      </section>
    </main>
  );
}
