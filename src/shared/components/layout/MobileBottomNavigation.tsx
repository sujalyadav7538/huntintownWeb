import {
  Plus,
  ClipboardList,
  LucideIcon,
  UserRound,
  Search,
  Home,
} from "lucide-react";
import { useIsTablet } from "@/src/shared/hooks/useBreakpoint";
import Notification from "@/src/shared/components/layout/Notification";

type Tab =
  | "landing"
  | "explore"
  | "activity"
  | "responses"
  | "login"
  | "profile"
  | "feed"
  | "dashboard"
  | "messaging";

interface MobileBottomNavigationProps {
  activeTab: string;
  setActiveTab: (tab: Tab) => void;
  isAuthenticated: boolean;
  onCreatePost: () => void;
}

interface NavItem {
  id: Tab;
  label: string;
  icon: LucideIcon;
  auth?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: "landing", label: "Home", icon: Home },
  { id: "explore", label: "Explore", icon: Search },
  { id: "activity", label: "Activity", icon: ClipboardList, auth: true },
];

export default function MobileBottomNavigation({
  activeTab,
  setActiveTab,
  isAuthenticated,
  onCreatePost,
}: MobileBottomNavigationProps) {
  const isTablet = useIsTablet();

  const isActive = (item: NavItem) =>
    item.id === activeTab ||
    (item.id === "activity" && activeTab === "dashboard") ||
    (item.id === "explore" && activeTab === "feed");

  const handleNavigation = (item: NavItem) => {
    if (item.auth && !isAuthenticated) {
      setActiveTab("login");
      return;
    }

    setActiveTab(item.id);
  };

  const renderNavItem = (item: NavItem) => {
    const active = isActive(item);
    const label = item.label;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNavigation(item)}
        aria-label={label}
        aria-current={active ? "page" : undefined}
        className={`flex w-full min-w-0 flex-col items-center gap-0.5 py-2.5 transition ${
          active ? "text-(--app-accent)" : "theme-text-muted"
        }`}
      >
        <item.icon className="h-4 w-4" />

        <span className="inline-flex h-4 items-center justify-center rounded-md px-1.5 text-[8px] font-bold uppercase tracking-wider">
          {label}
        </span>
      </button>
    );
  };

  return (
    <div className="theme-panel fixed inset-x-0 bottom-0 z-40 border-t border-[#232327] bg-[#121214]/95 shadow-xl backdrop-blur-md md:hidden">
      <div className="grid grid-cols-5 items-center px-2 pb-safe">
        {NAV_ITEMS.slice(0, 2).map(renderNavItem)}

        <button
          type="button"
          onClick={onCreatePost}
          aria-label="Create post"
          className="theme-btn-accent flex h-10 w-10 items-center justify-center justify-self-center rounded-full"
        >
          <Plus className="h-5 w-5" />
        </button>

        {NAV_ITEMS.slice(2).map(renderNavItem)}
        {!isTablet && (isAuthenticated ? (
          <Notification variant="bottom-nav" />
        ) : (
          <button
            type="button"
            onClick={() => setActiveTab("login")}
            aria-label="Sign In"
            className="flex w-full min-w-0 flex-col items-center gap-0.5 py-2.5 theme-text-muted"
          >
            <UserRound className="h-4 w-4" />
            <span className="inline-flex h-4 items-center justify-center rounded-md px-1.5 text-[8px] font-bold uppercase tracking-wider">Sign In</span>
          </button>
        ))}
      </div>
    </div>
  );
}