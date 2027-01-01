import { Link } from "react-router-dom";
import { useSeo } from "@/src/shared/hooks/useSeo";
import InfoPage, { InfoList, InfoSection } from "../components/InfoPage";

export default function SafetyPage() {
  useSeo({
    title: "Safety Tips & Community Guidelines",
    description:
      "How to stay safe when hiring or helping someone locally, and the community guidelines every HuntInTown member follows.",
    path: "/safety",
  });

  return (
    <InfoPage
      title="Safety and community guidelines"
      intro="HuntInTown connects people directly, so a few sensible checks go a long way."
      action={{ label: "Report a problem", to: "/contact" }}
    >
      <InfoSection id="safety-tips" title="Safety tips">
        <InfoList
          items={[
            "Read the person's profile, reviews and trust score before you agree to anything.",
            "Agree the scope, price and timing in HuntInTown chat, so there is a record.",
            "Meet in a public place first when you can, and tell someone where you will be.",
            "Be wary of anyone who wants full payment upfront. HuntInTown does not hold payments or offer refunds.",
            "Never share passwords, OTPs, card details or copies of your ID in chat.",
            "Check qualifications yourself for electrical, gas, medical, childcare or legal work.",
          ]}
        />
        <p>In an emergency in India, call 112.</p>
      </InfoSection>
      <InfoSection id="guidelines" title="Community guidelines">
        <InfoList
          items={[
            "Post real requirements, with an accurate title and location.",
            "If you are offering a service, choose “I'm offering a service” so it is labelled correctly.",
            "Be respectful. Harassment, discrimination and threats are not allowed.",
            "Keep your commitments, and say so early if plans change.",
            "Review honestly, and only about the job you did together.",
          ]}
        />
        <p>
          We may remove posts or restrict accounts that break these guidelines or our{" "}
          <Link to="/legal#prohibited" className="underline underline-offset-2">Terms</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
