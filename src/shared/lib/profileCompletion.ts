import type { User, UserMetric } from "@/src/shared/types";

type ProfileCompletionFields = Partial<
  Pick<
    User,
    "name" | "role" | "address" | "bio" | "about" | "avatar" | "skills" | "services" | "socialLinks"
  >
>;

export function calculateProfileCompletion(
  fields: ProfileCompletionFields,
): number {
  const checks = [
    Boolean(fields.name),
    Boolean(fields.role),
    Boolean(fields.address),
    Boolean(fields.bio),
    Boolean(fields.about),
    Boolean(fields.avatar),
    Boolean(fields.skills?.some((skill) => skill.trim().length > 0)),
    Boolean(fields.services?.some((service) => service.trim().length > 0)),
    Boolean(
      fields.socialLinks?.linkedin ||
        fields.socialLinks?.github ||
        fields.socialLinks?.website,
    ),
  ];

  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function getProfileCompletion(
  user: User | null | undefined,
  metric?: UserMetric | null,
): number {
  if (!user) return 0;

  const completion =
    metric?.profileMetrics?.completion ?? user.metric?.profileMetrics?.completion;

  if (typeof completion === "number" && Number.isFinite(completion)) {
    return Math.max(0, Math.min(100, Math.round(completion)));
  }

  return calculateProfileCompletion(user);
}
