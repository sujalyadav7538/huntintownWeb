import { useSeo } from "@/src/shared/hooks/useSeo";
import InfoPage, { InfoSection } from "../components/InfoPage";

const PRICES = [
  ["Creating an account", "Free"],
  ["Posting a requirement", "Free"],
  ["Responding to a requirement", "Free"],
  ["Chat", "Free"],
  ["Commission on agreed payments", "0%"],
];

export default function PricingPage() {
  useSeo({
    title: "Pricing",
    description:
      "HuntInTown is free to use: no fee to post, respond or chat, and zero commission on what you agree.",
    path: "/pricing",
  });

  return (
    <InfoPage
      title="Pricing"
      intro="HuntInTown is free to use. You pay the person who helps you, and nothing to us."
      action={{ label: "Post what you need", to: "/create-post" }}
    >
      <dl className="theme-divider divide-y divide-(--app-border) border-y">
        {PRICES.map(([label, price]) => (
          <div key={label} className="flex justify-between gap-4 py-3 text-sm">
            <dt className="theme-text-secondary">{label}</dt>
            <dd className="theme-text-primary font-semibold">{price}</dd>
          </div>
        ))}
      </dl>
      <InfoSection title="What “Premium” and “Urgent” mean">
        <p>
          They are search filters, not paid placements. Premium shows listings with a budget of ₹5,000
          or more. Urgent shows listings that need help right away and were posted in the last three days.
        </p>
      </InfoSection>
      <InfoSection title="How HuntInTown earns">
        <p>
          We don't currently charge members or sell boosted listings. If we add an optional paid feature,
          its price will be listed on this page before it goes live.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
