import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  MoreHorizontal,
  RefreshCw,
  Star,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { getCategoryPresentation } from "@/src/shared/lib/postConstants";
import { formatBudget } from "@/src/shared/utils";
import { useAppDialog } from "@/src/shared/components/layout/AppDialogProvider";
import type { DashboardPost, PostStatus } from "../types";
import { StatusBadge } from "./RequirementUI";

interface RequirementCardProps {
  post: DashboardPost;
  onExplore: () => void;
  onUpdateStatus: (status: PostStatus) => Promise<void>;
  onDelete: () => Promise<void>;
  onRate?: () => void;
}

export default function RequirementCard({
  post,
  onExplore,
  onUpdateStatus,
  onDelete,
  onRate,
}: RequirementCardProps) {
  const [pending, setPending] = useState(false);
  const [actionError, setActionError] = useState("");
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [descriptionOverflows, setDescriptionOverflows] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const actionsRef = useRef<HTMLDetailsElement>(null);
  const { showConfirm } = useAppDialog();

  useEffect(() => {
    const element = descriptionRef.current;
    if (!element || descriptionExpanded) return;
    const measureOverflow = () =>
      setDescriptionOverflows(element.scrollHeight > element.clientHeight + 1);
    measureOverflow();
    const observer = new ResizeObserver(measureOverflow);
    observer.observe(element);
    return () => observer.disconnect();
  }, [descriptionExpanded, post.description]);

  useEffect(() => {
    if (!actionsOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!actionsRef.current?.contains(event.target as Node)) {
        actionsRef.current?.removeAttribute("open");
        setActionsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        actionsRef.current?.removeAttribute("open");
        setActionsOpen(false);
      }
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [actionsOpen]);

  const runAction = async (action: () => Promise<void>) => {
    setPending(true);
    setActionError("");
    try {
      await action();
    } catch (cause) {
      setActionError(
        cause instanceof Error
          ? cause.message
          : "Could not update this requirement.",
      );
    } finally {
      setPending(false);
    }
  };

  const { label: categoryLabel, color: categoryAccent } =
    getCategoryPresentation(post.category);

  return (
    <article className={`theme-card group relative min-w-0 rounded-xl border p-3.5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#FF3F3F]/40 hover:shadow-md focus-within:border-[#FF3F3F]/40 md:rounded-lg md:p-4 ${actionsOpen ? "z-20" : ""}`}>
      <button
        type="button"
        onClick={onExplore}
        aria-label={`View requirement and offers for ${post.title}`}
        className="absolute inset-0 cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#FF3F3F]"
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-4 top-0 h-px opacity-60"
        style={{
          background: `linear-gradient(90deg, transparent, ${categoryAccent}, transparent)`,
        }}
      />
      <span
        aria-hidden="true"
        className="absolute inset-y-3 left-0 w-1 rounded-r-full md:hidden"
        style={{ backgroundColor: categoryAccent }}
      />
      <div className="mb-2 flex items-center justify-between gap-2 pr-10 md:hidden">
        <span
          className="rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider"
          style={{
            backgroundColor: `color-mix(in srgb, ${categoryAccent} 8%, transparent)`,
            borderColor: `color-mix(in srgb, ${categoryAccent} 20%, transparent)`,
            color: categoryAccent,
          }}
        >
          {categoryLabel}
        </span>
        <StatusBadge status={post.status} />
      </div>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className="theme-text-primary min-w-0 flex-1 text-[15px] font-bold leading-5 md:truncate md:whitespace-nowrap md:text-[14px] md:font-semibold">
              {post.title}
            </h3>
            <span className="hidden shrink-0 md:block">
              <StatusBadge status={post.status} />
            </span>
          </div>
          <p
            ref={descriptionRef}
            className={`theme-text-secondary mt-2 wrap-anywhere text-[13px] leading-5 ${descriptionExpanded ? "" : "line-clamp-2"}`}
          >
            {post.description}
          </p>
          {(descriptionOverflows || descriptionExpanded) && (
            <button
              type="button"
              onClick={() => setDescriptionExpanded((expanded) => !expanded)}
              aria-expanded={descriptionExpanded}
              className="relative z-10 mt-1 text-[11px] font-semibold text-[#FF6B6B] hover:underline"
            >
              {descriptionExpanded ? "Show less" : "Know more"}
            </button>
          )}
        </div>
        <div className="absolute right-3 top-2.5 z-10 flex shrink-0 items-center gap-1.5 md:relative md:right-auto md:top-auto">
          <details
            ref={actionsRef}
            className="relative"
            onToggle={(event) => setActionsOpen(event.currentTarget.open)}
          >
            <summary
              aria-label={`Actions for ${post.title}`}
              className="theme-divider theme-icon-muted flex h-8 w-8 list-none items-center justify-center rounded-md border transition hover:bg-white/5 [&::-webkit-details-marker]:hidden"
            >
              <MoreHorizontal className="h-4 w-4" />
            </summary>
            <div className="theme-panel absolute right-0 top-9 z-10 w-40 rounded-md border p-1 shadow-lg">
              <button
                type="button"
                disabled={pending || !["live", "in_progress"].includes(post.status)}
                onClick={() => {
                  actionsRef.current?.removeAttribute("open");
                  setActionsOpen(false);
                  void runAction(() => onUpdateStatus("completed"));
                }}
                className="theme-text-primary theme-hover-soft inline-flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-xs font-medium disabled:opacity-50"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Mark
                completed
              </button>
              {post.status === "expired" && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    actionsRef.current?.removeAttribute("open");
                    setActionsOpen(false);
                    void runAction(() => onUpdateStatus("live"));
                  }}
                  className="theme-text-primary theme-hover-soft inline-flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-xs font-medium disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-(--app-accent)" /> Renew and relist
                </button>
              )}
              {onRate && post.status === "completed" && (
                <button
                  type="button"
                  onClick={() => {
                    actionsRef.current?.removeAttribute("open");
                    setActionsOpen(false);
                    onRate();
                  }}
                  className="theme-text-primary theme-hover-soft inline-flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-xs font-medium"
                >
                  <Star className="h-3.5 w-3.5 text-amber-400" /> Rate helpers
                </button>
              )}
              <button
                type="button"
                disabled={pending}
                onClick={async () => {
                  actionsRef.current?.removeAttribute("open");
                  setActionsOpen(false);
                  if (await showConfirm(`Delete “${post.title}”?`, {
                    title: "Delete requirement",
                    confirmLabel: "Delete",
                  }))
                    void runAction(onDelete);
                }}
                className="theme-text-primary inline-flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-xs font-medium hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </details>
        </div>
      </div>
      <div className="theme-divider theme-text-muted mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-t pt-2.5 text-[11px]">
        <span
          className="hidden shrink-0 rounded-full border px-2 py-1 text-[8px] font-bold uppercase tracking-wider md:inline-flex"
          style={{
            backgroundColor: `${categoryAccent}0d`,
            borderColor: `${categoryAccent}22`,
            color: categoryAccent,
          }}
        >
          {categoryLabel}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-(--app-text) md:text-[11px] md:font-normal md:text-(--app-text-muted)">
          <Wallet className="h-3.5 w-3.5 text-(--app-accent) md:hidden" aria-hidden="true" />
          {formatBudget(post.budget)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock3 className="h-3.5 w-3.5 text-(--app-accent) md:hidden" aria-hidden="true" />
          {post.timeline || "Flexible"}
        </span>
        <button
          type="button"
          onClick={onExplore}
          aria-label={`View ${post.responsesCount} ${post.responsesCount === 1 ? "offer" : "offers"} for ${post.title}`}
          className="relative z-10 ml-auto inline-flex min-h-8 items-center gap-1 rounded-lg bg-[color-mix(in_srgb,var(--app-accent)_10%,transparent)] px-2.5 text-[11px] font-semibold text-(--app-accent) transition hover:bg-[color-mix(in_srgb,var(--app-accent)_18%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3F3F] md:min-h-0 md:rounded md:bg-transparent md:px-1 md:py-1 md:font-normal md:text-(--app-text-muted)"
        >
          <Users className="h-3.5 w-3.5" />
          {post.responsesCount} {post.responsesCount === 1 ? "offer" : "offers"}
        </button>
      </div>
      {actionError && (
        <p role="alert" className="mt-2 text-[11px] text-red-400">
          {actionError}
        </p>
      )}
    </article>
  );
}
