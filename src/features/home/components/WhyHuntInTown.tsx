import { BadgeCheck, MessageCircleMore, Users, Wallet } from "lucide-react";
import HomeInfoSection, {
  type HomeInfoCardData,
} from "@/src/features/home/components/HomeInfoSection";

const FEATURES: HomeInfoCardData[] = [
  {
    icon: Users,
    title: "People near you",
    accent: "home-icon-sky",
    points: ["Search by city, area or distance", "Everyday tasks, repairs, tutoring and more"],
  },
  {
    icon: Wallet,
    title: "Zero commission",
    accent: "home-icon-amber",
    points: ["Free to post and respond", "Agree the price between yourselves"],
  },
  {
    icon: MessageCircleMore,
    title: "Direct chat",
    accent: "home-icon-cyan",
    points: ["Talk before you commit", "No middleman passing messages"],
  },
  {
    icon: BadgeCheck,
    title: "Open track records",
    accent: "home-icon-emerald",
    points: ["Reviews from completed jobs", "A trust score with a published formula"],
  },
];

export default function WhyHuntInTown() {
  return (
    <HomeInfoSection
      title="Neighbours helping neighbours"
      description="HuntInTown is a local community, not an agency. You choose who helps, and you deal with them directly."
      items={FEATURES}
      columns="lg:grid-cols-4"
    />
  );
}
