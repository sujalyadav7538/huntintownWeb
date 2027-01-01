import { useAppSelector } from "@/src/store/hooks";
import { useSeo } from "@/src/shared/hooks/useSeo";
import InfoPage, { InfoList, InfoSection } from "../components/InfoPage";

export default function BecomeHelperPage() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  useSeo({
    title: "Become a Helper",
    description:
      "Find paid local work near you on HuntInTown. Free to join and respond, with zero commission on what you earn.",
    path: "/become-a-helper",
  });

  return (
    <InfoPage
      title="Become a helper"
      intro="Good at something people nearby need? Respond to local requirements and keep everything you agree with the requester."
      action={
        isAuthenticated
          ? { label: "Browse requirements", to: "/explore" }
          : { label: "Create a free account", to: "/login?mode=signup&next=%2Fexplore" }
      }
    >
      <InfoSection title="What you get">
        <InfoList
          items={[
            "Requirements near you, filtered by distance, city and category.",
            "No joining fee, no fee to respond and no commission.",
            "Payment straight from the requester, on terms you agree together.",
            "Reviews and a track record that stay on your profile.",
          ]}
        />
      </InfoSection>
      <InfoSection title="How to start">
        <InfoList
          items={[
            "Create an account and list your skills, so you appear in the helper directory.",
            "Add your area to see what is close by.",
            "Respond to a requirement with how you would do it and when you are free.",
          ]}
        />
      </InfoSection>
      <InfoSection title="Good to know">
        <p>
          HuntInTown introduces people. We don't employ helpers, set prices or hold payments, so agree
          the scope, price and timing in chat before you start.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
