import { BadgeCheck, MessageCircleMore, Users, Wallet } from "lucide-react";
import HomeInfoSection, {
  type HomeInfoCardData,
} from "@/src/features/home/components/HomeInfoSection";

const FEATURES: HomeInfoCardData[] = [
  {
    icon: BadgeCheck,
    title: "Transparent Trust",
    accent: "home-icon-emerald",
    description:
      "Profiles include reviews, trust scores, badges and response metrics so you can make informed decisions.",
    points: [
      "See reviews and trust scores",
      "Explore earned badges",
      "Check response insights",
    ],
  },
  {
    icon: MessageCircleMore,
    title: "Direct Conversations",
    accent: "home-icon-cyan",
    description:
      "Start a secure in-app conversation with an applicant directly from their offer.",
    points: [
      "Review an applicant's offer",
      "Start a conversation from the offer",
      "Chat privately in the app",
    ],
  },
  {
    icon: Wallet,
    title: "Zero Commission",
    accent: "home-icon-amber",
    description:
      "HuntInTown never takes a percentage from your agreed payment. You decide the price together.",
    points: [
      "No platform commission",
      "Agree on pricing directly",
      "Payments remain between users",
    ],
  },
  {
    icon: Users,
    title: "Built for Communities",
    accent: "home-icon-sky",
    description:
      "Find reliable people nearby for everyday tasks, services and local collaborations.",
    points: [
      "Find people nearby",
      "Get help with everyday tasks",
      "Connect for local services and collaborations",
    ],
  },
];

export default function WhyHuntInTown() {
  return (
    <HomeInfoSection
      eyebrow="WHY HUNTINTOWN"
      title={
        <>
          Built Around Trust,
          <span className="landing-eyebrow"> Not Transactions</span>
        </>
      }
      description="HuntInTown helps neighbours connect with confidence through transparent reputation, direct communication and a community-first marketplace."
      items={FEATURES}
      cardLabel="Benefit"
    />
  );
}
