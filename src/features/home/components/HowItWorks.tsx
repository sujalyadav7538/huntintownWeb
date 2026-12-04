import { FileText, Handshake, MessageCircle, Star } from "lucide-react";
import HomeInfoSection, {
  type HomeInfoCardData,
} from "@/src/features/home/components/HomeInfoSection";

const STEPS: HomeInfoCardData[] = [
  {
    icon: FileText,
    title: "Post a Requirement",
    accent: "home-icon-cyan",
    desktopPoints: [
      "Describe what you need",
      "Set your budget, location and timeline",
    ],
    mobilePoints: [
      "Describe what you need",
      "Set a budget and location",
      "Choose a timeline",
    ],
  },
  {
    icon: Handshake,
    title: "Receive Offers",
    accent: "home-icon-amber",
    desktopPoints: [
      "Nearby helpers submit offers",
      "Each offer explains how they can help",
    ],
    mobilePoints: [
      "Nearby helpers submit offers",
      "Review their proposals",
      "See how each helper can help",
    ],
  },
  {
    icon: MessageCircle,
    title: "Start a Conversation",
    accent: "home-icon-sky",
    desktopPoints: [
      "Review each helper's profile and offer",
      "Start a private chat with the people you want to contact",
    ],
    mobilePoints: [
      "Review each helper's profile",
      "Compare their offers",
      "Start a private chat",
    ],
  },
  {
    icon: MessageCircle,
    title: "Coordinate Securely",
    accent: "home-icon-emerald",
    desktopPoints: [
      "Open a conversation from an individual offer",
      "Discuss the work directly with each helper",
    ],
    mobilePoints: [
      "Open a conversation from an offer",
      "Discuss the work with each helper",
      "Coordinate directly in chat",
    ],
  },
  {
    icon: Star,
    title: "Complete & Review",
    accent: "home-icon-red",
    desktopPoints: [
      "Finish the agreed work",
      "Leave an honest review to build community trust",
    ],
    mobilePoints: [
      "Finish the agreed work",
      "Leave an honest review",
      "Help build community trust",
    ],
  },
];

export default function HowItWorks() {
  return (
    <HomeInfoSection
      eyebrow="HOW IT WORKS"
      title={
        <>
          From Requirement
          <span className="landing-eyebrow"> to Completion</span>
        </>
      }
      description="A simple workflow designed to help local communities connect, collaborate and build trust."
      items={STEPS}
      cardLabel="Step"
    />
  );
}
