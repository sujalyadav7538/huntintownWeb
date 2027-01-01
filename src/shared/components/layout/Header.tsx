import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import { useIsTablet } from "@/src/shared/hooks/useBreakpoint";
import { toggleTheme } from "@/src/store/uiSlice";

import DesktopNavigation from "@/src/shared/components/layout/header/DesktopNavigation";
import MobileNavigation from "@/src/shared/components/layout/header/MobileNavigation";

interface HeaderProps {
  isLandingPage: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openCreatePost: () => void;
  onLogoutSimulate: () => void;
  handleSidePanelOpen: () => void;
  hideOnMobile?: boolean;
}

export default function Header({
  isLandingPage,
  activeTab,
  setActiveTab,
  openCreatePost,
  onLogoutSimulate,
  handleSidePanelOpen,
  hideOnMobile = false,
}: HeaderProps) {
  const dispatch = useAppDispatch();
  const isTablet = useIsTablet();

  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const theme = useAppSelector((s) => s.ui.theme);
  const isSidePanelOpen = useAppSelector((s) => s.ui.isSidePanelOpen);

  const unreadMessagesCount = useAppSelector((s) => s.conversations.unreadMessageCount);

  const onToggleTheme = () => dispatch(toggleTheme());

  // Screens that hide the mobile header still need to start below the notch.
  if (!isTablet && hideOnMobile) {
    return <div className="theme-header shrink-0 pt-safe" aria-hidden="true" />;
  }

  return (
    <header
      className={`theme-header ${isLandingPage ? "theme-header-landing" : ""} relative z-100 shrink-0 border-b border-[#242428] pt-safe`}
    >
      <div className={isTablet ? "h-16" : "h-14"}>
      {isTablet ? (
        <DesktopNavigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          unreadMessagesCount={unreadMessagesCount}
          isAuthenticated={isAuthenticated}
          openCreatePost={openCreatePost}
          onLogoutSimulate={onLogoutSimulate}
          theme={theme}
          onToggleTheme={onToggleTheme}
        />
      ) : (
        <MobileNavigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          unreadMessagesCount={unreadMessagesCount}
          handleSidePanelOpen={handleSidePanelOpen}
          isSidePanelOpen={isSidePanelOpen}
          theme={theme}
          onToggleTheme={onToggleTheme}
        />
      )}
      </div>
    </header>
  );
}
