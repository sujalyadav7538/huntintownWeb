import {
  HandHeart,
  LayoutGrid,
  LoaderCircle,
  MapPin,
  Star,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { ListingCounts } from "../hooks/useListings";
import type { ListingFilter } from "../lib/criteria";

interface CategoryFilterRowProps {
  filter: ListingFilter;
  onFilterChange: (filter: ListingFilter) => void;
  counts: ListingCounts | null;
  nearbyActive: boolean;
  locating: boolean;
  onToggleNearby: () => void;
}

const FILTER_TABS: {
  value: ListingFilter;
  label: string;
  hint: string;
  icon: LucideIcon;
  hideWhenEmpty?: boolean;
}[] = [
  { value: "all", label: "All", hint: "Every live listing", icon: LayoutGrid },
  { value: "urgent", label: "Urgent", hint: "Needed now, posted in the last 3 days", icon: Zap },
  { value: "trending", label: "Trending", hint: "Most responses", icon: TrendingUp, hideWhenEmpty: true },
  { value: "premium", label: "Premium", hint: "Budget of ₹5,000 or more", icon: Star },
  { value: "offers", label: "Offers", hint: "Services people are offering", icon: HandHeart, hideWhenEmpty: true },
];

const chipClass = (active: boolean) =>
  `inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition ${
    active ? "theme-chip-active" : "theme-chip theme-divider"
  }`;

const iconClass = (active: boolean) =>
  `h-3.5 w-3.5 ${active ? "text-(--app-accent)" : "theme-icon-muted"}`;

export default function CategoryFilterRow({
  filter,
  onFilterChange,
  counts,
  nearbyActive,
  locating,
  onToggleNearby,
}: CategoryFilterRowProps) {
  return (
    <div
      role="group"
      aria-label="Filter requirements"
      className="flex min-w-0 gap-1.5 overflow-x-auto scrollbar-hide"
    >
      {FILTER_TABS.map(({ value, label, hint, icon: Icon, hideWhenEmpty }) => {
        const active = filter === value;
        const count = counts?.[value];
        if (hideWhenEmpty && !active && !count) return null;

        return (
          <button
            key={value}
            type="button"
            title={hint}
            aria-pressed={active}
            onClick={() => onFilterChange(value)}
            className={chipClass(active)}
          >
            <Icon className={iconClass(active)} aria-hidden="true" />
            {label}
            {count !== undefined && (
              <span className="theme-text-muted font-medium">{count}</span>
            )}
          </button>
        );
      })}
      <button
        type="button"
        title="Requirements around you"
        aria-pressed={nearbyActive}
        disabled={locating}
        onClick={onToggleNearby}
        className={chipClass(nearbyActive)}
      >
        {locating ? (
          <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <MapPin className={iconClass(nearbyActive)} aria-hidden="true" />
        )}
        Nearby
      </button>
    </div>
  );
}
