import { Handshake, Shield, Wallet } from "lucide-react";
import HomeInfoSection, {
  type HomeInfoCardData,
} from "@/src/features/home/components/HomeInfoSection";

const PRINCIPLES: HomeInfoCardData[] = [
  {
    icon: Wallet,
    title: "Be fair about money",
    accent: "home-icon-emerald",
    points: ["Agree the price before work starts", "Pay for what was agreed"],
  },
  {
    icon: Handshake,
    title: "Keep your word",
    accent: "home-icon-cyan",
    points: ["Reply clearly and on time", "Say so early if plans change"],
  },
  {
    icon: Shield,
    title: "Stay safe",
    accent: "home-icon-red",
    points: ["Meet in public first when you can", "Never share passwords or OTPs"],
  },
];

export default function CommunityPrinciples() {
  return (
    <HomeInfoSection
      id="community-principles"
      title="Simple community principles"
      description="A few habits that make local help work for everyone."
      items={PRINCIPLES}
      columns="lg:grid-cols-3"
    />
  );
}
