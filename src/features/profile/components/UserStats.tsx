import { Star, Shield, MessageCircle, UserCheck } from "lucide-react";
import { UserMetric } from "@/src/shared/types";
import ContextInfo, {
  PROFILE_COMPLETION_INFO,
  TRUST_SCORE_INFO,
} from "@/src/shared/components/ContextInfo";

interface UserStatsProps {
  metric?: UserMetric | null;
  isOwner: boolean;
  myPostsCount: number;

  onMyPosts: () => void;
  onApplications: () => void;
  onSavedPosts: () => void;
  onAnalytics: () => void;
}

const UserStats = ({
  metric,
  isOwner,
  myPostsCount,
  onMyPosts,
  onApplications,
  onSavedPosts,
  onAnalytics,
}: UserStatsProps) => {
  /*
   * =========================================================
   * REVIEW METRICS
   * =========================================================
   */

  const rating = metric?.reviewMetrics?.averageRating ?? 0;

  const totalReviews = metric?.reviewMetrics?.totalReviews ?? 0;

  /*
   * =========================================================
   * HELPER METRICS
   * =========================================================
   */

  const conversationsStarted =
    metric?.activityMetrics?.conversationsStarted ?? 0;

  /*
   * =========================================================
   * HUNTER METRICS
   * =========================================================
   */

  const postsCreated = metric?.hunterMetrics?.postsCreated ?? 0;

  const postsCompleted = metric?.hunterMetrics?.postsCompleted ?? 0;

  const responsesReceived = metric?.hunterMetrics?.responsesReceived ?? 0;

  /*
   * Post completion rate
   */
  const postCompletionRate =
    postsCreated > 0 ? Math.round((postsCompleted / postsCreated) * 100) : 0;

  /*
   * =========================================================
   * PROFILE
   * =========================================================
   */

  const profileCompletion = metric?.profileMetrics?.completion ?? 0;

  /*
   * =========================================================
   * TRUST
   * =========================================================
   */

  const trustScore = metric?.trustScore ?? 0;

  /*
   * =========================================================
   * ACTIVITY
   * =========================================================
   */

  const activeDays = metric?.activityMetrics?.activeDays ?? 0;

  /*
   * =========================================================
   * COMPACT STATS
   * =========================================================
   *
   * These are the four most useful numbers for the profile
   * header.
   */

  const stats = [
    {
      label: "Trust Score",
      value: trustScore > 0 ? trustScore.toFixed(1) : "0",
      icon: Shield,
      iconClass: "text-[#ff5a5a] fill-[#ff3f3f]/20",
      info: TRUST_SCORE_INFO,
      infoTitle: "Trust Score",
    },
    {
      label: "Rating",
      value: rating > 0 ? rating.toFixed(1) : "0.0",
      icon: Star,
      iconClass: "text-amber-400 fill-amber-400",
      desc:
        totalReviews > 0
          ? `${totalReviews} review${totalReviews !== 1 ? "s" : ""}`
          : "0 Reviews",
    },
    {
      label: "Conversations",
      value: conversationsStarted.toString(),
      icon: MessageCircle,
      iconClass: "text-emerald-400",
      desc: "Started or joined",
    },
    {
      label: "Profile",
      value: `${profileCompletion}%`,
      icon: UserCheck,
      iconClass: "text-blue-400 fill-blue-400/10",
      info: PROFILE_COMPLETION_INFO,
      infoTitle: "Profile Completion",
      desc:
        responsesReceived > 0
          ? `${responsesReceived} responses`
          : `${activeDays} active day${activeDays !== 1 ? "s" : ""}`,
    },
  ];

  return (
    <div className="space-y-3">
      {/* =====================================================
          COMPACT STATS
      ====================================================== */}

      <div className="theme-profile-stats grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="theme-profile-stat flex min-w-0 flex-row items-center gap-3 rounded-lg border px-3 py-3.5 sm:justify-center sm:px-4"
            >
              <div className=" flex h-8 w-8 shrink-0 items-center justify-center sm:h-9 sm:w-9">
                {stat.label === "Trust Score" ? (
                  <>
                    <Icon className="h-6 w-6 fill-[color-mix(in_srgb,var(--app-red)_20%,transparent)] text-(--app-red) sm:hidden" />
                    <Icon className={`hidden h-6 w-6 sm:block ${stat.iconClass}`} />
                  </>
                ) : (
                  <Icon className={`h-6 w-6 ${stat.iconClass}`} />
                )}
              </div>

              <div className="min-w-0 flex flex-col">
                <div className="flex items-center gap-1">
                  <span className="theme-text-primary text-[13px] font-bold sm:text-[14px]">
                    {stat.value}
                  </span>
                  {stat.info && stat.infoTitle && (
                    <ContextInfo
                      title={stat.infoTitle}
                      message={stat.info}
                      className="sm:hidden"
                    />
                  )}
                </div>

                <p className="theme-text-secondary line-clamp-1 text-[9px] font-medium sm:text-[10px]">
                  {stat.label}
                </p>

                {stat?.desc && (
                  <span className="theme-text-muted line-clamp-1 text-[8px] sm:text-[9px]">
                    {stat?.desc}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UserStats;
