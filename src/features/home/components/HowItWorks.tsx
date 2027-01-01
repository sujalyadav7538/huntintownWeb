import { FileText, Handshake, ListChecks, MessageCircle, Star } from "lucide-react";
import HomeInfoSection, {
  type HomeInfoCardData,
} from "@/src/features/home/components/HomeInfoSection";

export const STEPS: HomeInfoCardData[] = [
  {
    icon: FileText,
    title: "Post what you need",
    accent: "home-icon-cyan",
    points: ["Describe the job", "Add your area, budget and timeline"],
  },
  {
    icon: Handshake,
    title: "Get responses",
    accent: "home-icon-amber",
    points: ["People nearby offer to help", "Each one says how they would do it"],
  },
  {
    icon: MessageCircle,
    title: "Chat privately",
    accent: "home-icon-sky",
    points: ["Check profiles and reviews", "Message the people you like"],
  },
  {
    icon: ListChecks,
    title: "Agree and start",
    accent: "home-icon-emerald",
    points: ["Settle the scope, price and time", "Pay each other directly"],
  },
  {
    icon: Star,
    title: "Complete and review",
    accent: "home-icon-red",
    points: ["Mark the job complete", "Leave an honest review"],
  },
];

export default function HowItWorks() {
  return (
    <HomeInfoSection
      id="how-it-works"
      title="How local help works on HuntInTown"
      description="From a first post to a finished job, in five steps."
      items={STEPS}
      numbered
      columns="lg:grid-cols-5"
    />
  );
}
