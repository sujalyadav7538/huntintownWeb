// MobileNavigation.tsx

import { useAppSelector } from "@/src/store/hooks";
import { Menu, MessageSquare, UserRound } from "lucide-react";
import UserAvatar from "@/src/shared/components/UserAvatar";
import { getProfileCompletion } from "@/src/shared/lib/profileCompletion";

interface MobileNavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  unreadMessagesCount: number;
  handleSidePanelOpen: () => void;
  isSidePanelOpen: boolean;
  theme: "dark" | "light";
  onToggleTheme: () => void;
}

export default function MobileNavigation({
  activeTab,
  setActiveTab,
  unreadMessagesCount,
  handleSidePanelOpen,
  isSidePanelOpen,
  theme,
}: MobileNavigationProps) {
  const { isAuthenticated, currentUser } = useAppSelector(
    (state) => state.auth,
  );

  const isMessagingActive = activeTab === "messaging";
  const isLoginActive = activeTab === "login";
  const profileCompletion = getProfileCompletion(currentUser);

  return (
    <div className="grid h-full grid-cols-[1fr_auto_1fr] items-center px-3 sm:px-4">
      {isAuthenticated ? (
        <button
          type="button"
          onClick={handleSidePanelOpen}
          aria-label={`Open profile menu. Profile ${profileCompletion}% complete`}
          title={`Profile ${profileCompletion}% complete`}
          aria-expanded={isSidePanelOpen}
          aria-controls="mobile-side-panel"
          className="relative flex h-10 w-10 items-center justify-center rounded-full text-(--app-text-muted) transition hover:text-(--app-text)"
        >
          {currentUser ? (
            <>
              <UserAvatar
                name={currentUser.name}
                src={currentUser.avatar}
                className="h-8 w-8 rounded-full"
                fallbackClassName="text-xs font-semibold"
              />
              <span
                className={`pointer-events-none absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
                  profileCompletion === 100 ? "bg-emerald-500" : "bg-red-500"
                }`}
                aria-hidden="true"
              />
            </>
          ) : (
            <UserRound className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={handleSidePanelOpen}
          aria-label="Open menu"
          aria-expanded={isSidePanelOpen}
          aria-controls="mobile-side-panel"
          className="flex h-10 w-10 items-center justify-center rounded-full text-(--app-text-muted) transition hover:text-(--app-text)"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      )}

      <button
        type="button"
        onClick={() => setActiveTab("landing")}
        className="flex items-center justify-self-center"
        aria-label="Home"
      >
        <img
          src={theme === "dark" ? "/dark_logo.webp" : "/light_logo.webp"}
          alt="HuntInTown"
          className="h-11 w-auto max-w-[42vw] scale-x-110 object-contain"
        />
      </button>

      <div className="flex items-center justify-self-end gap-1.5">
        {isAuthenticated && currentUser ? (
          <button
            type="button"
            onClick={() => setActiveTab("messaging")}
            aria-label="Chat"
            aria-current={isMessagingActive ? "page" : undefined}
            className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
              isMessagingActive
                ? "bg-[color-mix(in_srgb,var(--app-accent)_12%,transparent)] text-(--app-accent)"
                : "text-(--app-text-muted) hover:text-(--app-text)"
            }`}
          >
            <MessageSquare className="h-5 w-5" />
            {unreadMessagesCount > 0 && (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF3F3F] px-1 text-[9px] font-bold text-white">
                {unreadMessagesCount > 9 ? "9+" : unreadMessagesCount}
              </span>
            )}
          </button>
        ) : isAuthenticated ? (
          <button
            type="button"
            onClick={() => setActiveTab("login")}
            aria-label="Sign In"
            className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
              isLoginActive
                ? "text-(--app-accent)"
                : "text-(--app-text-muted) hover:text-(--app-text)"
            }`}
          >
            <UserRound className="h-5 w-5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}