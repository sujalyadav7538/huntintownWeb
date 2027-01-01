import { useEffect, useRef, useState } from "react";
import { ArrowRight, MessageCircle, Wallet } from "lucide-react";
import { getCategoryPresentation } from "@/src/shared/lib/postConstants";
import { formatBudget } from "@/src/shared/utils";
import type { SubmittedResponse } from "../types";
import { StatusBadge } from "../requirements/RequirementUI";

interface SubmittedOfferCardProps {
  item: SubmittedResponse;
  onExplore: () => void;
  onChat: () => void;
}

export default function SubmittedOfferCard({
  item,
  onExplore,
  onChat,
}: SubmittedOfferCardProps) {
  const post = item.postId;
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [descriptionOverflows, setDescriptionOverflows] = useState(false);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const { label: categoryLabel, color: categoryAccent } =
    getCategoryPresentation(post.category);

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

  return (
    <article className="theme-card group relative min-w-0 overflow-hidden rounded-xl border p-3.5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#FF3F3F]/40 hover:shadow-md focus-within:border-[#FF3F3F]/40 md:rounded-lg md:p-4">
      <button
        type="button"
        onClick={onExplore}
        aria-label={`View ${post.title}`}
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
      <div className="mb-2 flex items-center justify-between gap-2 md:hidden">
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
            <span className="hidden md:block">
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
        <div className="relative z-10 hidden shrink-0 items-center gap-1.5 md:flex">
          {item.conversationId && (
            <button
              type="button"
              onClick={onChat}
              aria-label={`Chat about ${post.title}`}
              title="Open conversation"
              className="flex h-5 w-5 items-center justify-center bg-transparent text-[#FF6B6B] hover:text-[#FF3F3F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3F3F]"
            >
              <MessageCircle className="h-4 w-4" />
            </button>
          )}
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
        <span className="inline-flex items-center gap-1.5 text-(--app-accent) md:text-(--app-text-muted)">
          <span className="h-1.5 w-1.5 rounded-full bg-(--app-accent) md:hidden" aria-hidden="true" />
          {item.conversationId ? "Chat started" : "Offer submitted"}
        </span>
        <button
          type="button"
          onClick={item.conversationId ? onChat : onExplore}
          aria-label={item.conversationId ? `Chat about ${post.title}` : `View offer for ${post.title}`}
          className="relative z-10 ml-auto inline-flex min-h-8 items-center gap-1 rounded-lg bg-[color-mix(in_srgb,var(--app-accent)_10%,transparent)] px-2.5 text-[11px] font-semibold text-(--app-accent) transition hover:bg-[color-mix(in_srgb,var(--app-accent)_18%,transparent)] md:hidden"
        >
          {item.conversationId ? "Chat" : "View"}
          {item.conversationId ? <MessageCircle className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
        </button>
      </div>
    </article>
  );
}
