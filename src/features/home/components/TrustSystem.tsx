import {
  Award,
  ShieldAlert,
  ShieldCheck,
  Star,
  UserCheck,
  Zap,
} from "lucide-react";
import HomeInfoSection, {
  type HomeInfoCardData,
} from "@/src/features/home/components/HomeInfoSection";

const TRUST_FEATURES: HomeInfoCardData[] = [
  {
    icon: ShieldCheck,
    title: "Trust Score",
    accent: "trust-icon-emerald",
    desktopPoints: [
      "Reviews and completed work shape your score",
      "Response behaviour, reliability and participation also contribute",
    ],
    mobilePoints: [
      "Reviews contribute to your score",
      "Completed work helps shape it",
      "Response behaviour and reliability also count",
    ],
  },
  {
    icon: Award,
    title: "Achievement Badges",
    accent: "trust-icon-amber",
    desktopPoints: [
      "Earn badges by consistently helping the community",
      "High-quality interactions count toward progress",
    ],
    mobilePoints: [
      "Help people in the community",
      "Contribute consistently",
      "Quality interactions count toward badges",
    ],
  },
  {
    icon: Star,
    title: "Verified Reviews",
    accent: "trust-icon-sky",
    desktopPoints: [
      "Only genuine collaborations contribute to your reputation",
      "Verified experiences make reviews more trustworthy",
    ],
    mobilePoints: [
      "Reviews reflect genuine collaborations",
      "They contribute to your reputation",
      "Verified experiences support trust",
    ],
  },
  {
    icon: Zap,
    title: "Response Insights",
    accent: "trust-icon-cyan",
    desktopPoints: [
      "Quick responses build confidence",
      "Help others choose reliable collaborators",
    ],
    mobilePoints: [
      "Quick responses build confidence",
      "Response behaviour informs reputation",
      "Help others choose reliable collaborators",
    ],
  },
  {
    icon: ShieldAlert,
    title: "Community Accountability",
    accent: "trust-icon-red",
    desktopPoints: [
      "Repeated policy violations can reduce credibility",
      "Poor conduct affects community trust over time",
    ],
    mobilePoints: [
      "Policy violations can reduce credibility",
      "Poor conduct affects community trust",
      "Reputation reflects participation over time",
    ],
  },
  {
    icon: UserCheck,
    title: "Profile Strength",
    accent: "trust-icon-orange",
    desktopPoints: [
      "Complete profiles help other members get to know you",
      "Verified information supports confident collaboration",
    ],
    mobilePoints: [
      "Complete your profile",
      "Help others get to know you",
      "Verified information supports trust",
    ],
  },
];

export default function TrustSystem() {
  return (
    <HomeInfoSection
      id="trust-system"
      eyebrow="TRUST ECOSYSTEM"
      title={
        <>
          Reputation That Is
          <span className="landing-eyebrow"> Earned</span>, Not Claimed
        </>
      }
      description="Every interaction contributes to your reputation. HuntInTown combines multiple trust signals to help community members make informed decisions."
      items={TRUST_FEATURES}
      cardLabel="Signal"
    />
  );
}
