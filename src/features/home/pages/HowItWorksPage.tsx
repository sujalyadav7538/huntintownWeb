import { Link } from "react-router-dom";
import { useSeo } from "@/src/shared/hooks/useSeo";
import { STEPS } from "../components/HowItWorks";
import InfoPage, { InfoList, InfoSection } from "../components/InfoPage";

export default function HowItWorksPage() {
  useSeo({
    title: "How It Works",
    description:
      "How to get local help on HuntInTown, and how to offer it: post a requirement, compare responses, chat, agree and review.",
    path: "/how-it-works",
  });

  return (
    <InfoPage
      title="How HuntInTown works"
      intro="You post what you need. People nearby respond. You choose who to talk to, and agree the details between yourselves."
      action={{ label: "Post what you need", to: "/create-post" }}
    >
      <InfoSection title="If you need help">
        <ol className="space-y-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="theme-chip-active flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold">
                {index + 1}
              </span>
              <div>
                <h3 className="theme-text-primary font-semibold">{step.title}</h3>
                <p>{step.points.join(". ")}.</p>
              </div>
            </li>
          ))}
        </ol>
      </InfoSection>
      <InfoSection title="If you want to help">
        <InfoList
          items={[
            <>Browse <Link to="/explore" className="underline underline-offset-2">open requirements</Link> by city, category or distance.</>,
            "Respond with a short message about how you would do the job. You can respond once per requirement.",
            "If the requester is interested, they open a chat with you.",
            "After the job is marked complete, you can review each other.",
          ]}
        />
      </InfoSection>
      <InfoSection title="How long a post stays up">
        <p>
          Every post expires. You choose how long it stays live, up to 30 days, and it never outlasts
          the timeline you set: a post for “Today” closes after one day. You can renew an expired post
          from your dashboard.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
