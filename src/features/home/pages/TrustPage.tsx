import { Link } from "react-router-dom";
import { useSeo } from "@/src/shared/hooks/useSeo";
import InfoPage, { InfoList, InfoSection } from "../components/InfoPage";

const WEIGHTS = [
  ["Reviews", "30%", "Average star rating from completed jobs"],
  ["Helping", "20%", "How often your responses lead to a chat and a finished job"],
  ["Requesting", "20%", "How often you contact responders and complete your posts"],
  ["Reply time", "20%", "How quickly you first reply in chats"],
  ["Profile", "10%", "How complete your profile is"],
];

const BADGES = [
  ["Profile Complete", "All profile details filled in"],
  ["Top Rated", "4.8 or higher across at least 20 reviews"],
  ["Trusted Helper", "25 or more completed jobs with 95% completion"],
  ["Popular Helper", "50 or more accepted offers with 70% acceptance"],
  ["Elite Member", "A trust score of 90 or higher"],
];

export default function TrustPage() {
  useSeo({
    title: "Trust Score, Badges & Verification",
    description:
      "How HuntInTown calculates trust scores, what each badge requires, and what verified does and does not mean.",
    path: "/trust",
  });

  return (
    <InfoPage
      title="Trust on HuntInTown"
      intro="We show you signals. We don't vouch for individual members. Here is exactly what each signal means."
      action={{ label: "Read the safety tips", to: "/safety" }}
    >
      <InfoSection id="score" title="Trust score">
        <p>A number out of 100, recalculated as members use HuntInTown. It is made up of:</p>
        <dl className="divide-y divide-(--app-border)">
          {WEIGHTS.map(([name, weight, detail]) => (
            <div key={name} className="grid grid-cols-[1fr_auto] gap-x-4 py-2.5">
              <dt className="theme-text-primary font-semibold">{name}</dt>
              <dd className="theme-text-primary font-semibold">{weight}</dd>
              <dd className="theme-text-muted col-span-2">{detail}</dd>
            </div>
          ))}
        </dl>
        <p>
          New members start low because they have no history yet. A low score means “not much to go on”,
          not “unsafe”.
        </p>
      </InfoSection>
      <InfoSection id="badges" title="Badges">
        <p>Badges are awarded automatically and can't be bought.</p>
        <InfoList
          items={BADGES.map(([name, rule]) => (
            <>
              <strong className="theme-text-primary">{name}:</strong> {rule}
            </>
          ))}
        />
      </InfoSection>
      <InfoSection id="reviews" title="Reviews">
        <p>
          Only the requester and the helpers they selected can leave a review, only after a job is marked
          complete, and only once each per job.
        </p>
      </InfoSection>
      <InfoSection id="verification" title="Verification">
        <p>
          A verified mark appears only when HuntInTown has confirmed that specific detail, such as an
          email address or a government ID. Most members have not been verified, and a profile without the
          mark has not been checked.
        </p>
        <p>
          Verification confirms a detail. It does not guarantee someone's skill, reliability or conduct.
          See our <Link to="/legal#connections" className="underline underline-offset-2">Terms</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
