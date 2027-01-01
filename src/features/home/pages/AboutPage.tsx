import { useSeo } from "@/src/shared/hooks/useSeo";
import { LANDING_CITIES } from "../../../../scripts/places.mjs";
import InfoPage, { InfoList, InfoSection } from "../components/InfoPage";

const cityNames = LANDING_CITIES.map((city) => city.name);
const cityList = `${cityNames.slice(0, -1).join(", ")} and ${cityNames[cityNames.length - 1]}`;

export default function AboutPage() {
  useSeo({
    title: "About Us",
    description:
      "HuntInTown is a local community where neighbours post what they need and people nearby offer to help, with no middlemen and zero commission.",
    path: "/about",
  });

  return (
    <InfoPage
      title="Local help, from people around you"
      intro="No one should miss out on help, or on work, because they don't know the right person. HuntInTown is a community where neighbours post what they need and people nearby offer to help."
      action={{ label: "Browse local requests", to: "/explore" }}
    >
      <InfoSection title="Why we built it">
        <p>
          When something breaks or a child needs a tutor, most of us ask the same few contacts and take
          whoever is free. Meanwhile, someone two streets away has the skill and the time. HuntInTown puts
          those two people in touch.
        </p>
      </InfoSection>
      <InfoSection title="How we're different">
        <InfoList
          items={[
            "You deal with people directly. There is no agency in between.",
            "It is free to post and respond, and we take no commission.",
            "Reputation comes from completed jobs and honest reviews.",
          ]}
        />
      </InfoSection>
      <InfoSection title="What we don't do">
        <p>
          We don't employ helpers, guarantee their work, verify every member or handle payments. We show
          you reviews, history and a trust score so you can decide for yourself.
        </p>
      </InfoSection>
      <InfoSection title="Where we are">
        <p>We're starting in Delhi NCR: {cityList}. More cities will follow as the community grows.</p>
      </InfoSection>
    </InfoPage>
  );
}
