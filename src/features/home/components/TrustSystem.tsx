import { Link } from "react-router-dom";
import { Award, ShieldCheck, Star, UserCheck, Users, Zap } from "lucide-react";
import HomeInfoSection, {
  type HomeInfoCardData,
} from "@/src/features/home/components/HomeInfoSection";

const TRUST_FEATURES: HomeInfoCardData[] = [
  {
    icon: ShieldCheck,
    title: "Trust score",
    accent: "trust-icon-emerald",
    points: ["A score out of 100", "Built from reviews, completed work and replies"],
  },
  {
    icon: Star,
    title: "Reviews from real jobs",
    accent: "trust-icon-sky",
    points: ["Only people on a completed job can review", "One review per person, per job"],
  },
  {
    icon: Zap,
    title: "Response times",
    accent: "trust-icon-cyan",
    points: ["Measured from actual chats", "Faster replies raise the score"],
  },
  {
    icon: Award,
    title: "Badges",
    accent: "trust-icon-amber",
    points: ["Awarded for set milestones", "They can't be bought"],
  },
  {
    icon: UserCheck,
    title: "Profile details",
    accent: "trust-icon-orange",
    points: ["See skills, work and history", "Fuller profiles score higher"],
  },
  {
    icon: Users,
    title: "You decide",
    accent: "trust-icon-red",
    points: ["New members start with a low score", "Check the profile and chat before you agree"],
  },
];

export default function TrustSystem() {
  return (
    <>
      <HomeInfoSection
        id="trust-system"
        title="Reputation that is earned"
        description="HuntInTown does not vouch for individual members. These signals help you judge for yourself."
        items={TRUST_FEATURES}
        columns="lg:grid-cols-3"
      />
      <p className="-mt-4 pb-6 text-center text-sm">
        <Link to="/trust" className="font-semibold text-(--app-accent) underline underline-offset-4">
          See how the trust score is calculated
        </Link>
      </p>
    </>
  );
}
