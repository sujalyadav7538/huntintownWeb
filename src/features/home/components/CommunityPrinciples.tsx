import { Handshake, Shield, Wallet } from "lucide-react";
import HomeInfoSection, {
  type HomeInfoCardData,
} from "@/src/features/home/components/HomeInfoSection";

const PRINCIPLES: HomeInfoCardData[] = [
  {
    icon: Wallet,
    title: "Fair Payments",
    accent: "home-icon-emerald",
    points: [
      "No platform commission",
      "Agree on pricing directly",
      "Payments remain between users",
    ],
  },
  {
    icon: Handshake,
    title: "Respect Commitments",
    accent: "home-icon-cyan",
    points: [
      "Start conversations with the helpers you want to contact",
      "Communicate clearly",
      "Complete agreed work honestly",
    ],
  },
  {
    icon: Shield,
    title: "Stay Safe",
    accent: "home-icon-red",
    points: [
      "Review profiles before starting a conversation",
      "Meet in safe public locations when required",
      "Use HuntInTown chat for communication",
    ],
  },
];

export default function CommunityPrinciples() {
  return (
    <HomeInfoSection
      id="community-principles"
      eyebrow="COMMUNITY FIRST"
      title={
        <>
          Simple Principles.
          <span className="landing-eyebrow"> Strong Community.</span>
        </>
      }
      description="HuntInTown is built on transparency, respect and local trust. Every member contributes to creating a safer and more reliable community."
      items={PRINCIPLES}
    />
  );
}
