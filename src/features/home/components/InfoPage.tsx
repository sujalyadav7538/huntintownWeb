import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface InfoPageProps {
  title: string;
  intro: string;
  children: ReactNode;
  action?: { label: string; to: string };
}

/** Shared layout for the short explanatory pages linked from the footer. */
export default function InfoPage({ title, intro, children, action }: InfoPageProps) {
  return (
    <>
      <article className="mx-auto max-w-3xl px-3 py-6 lg:py-14">
        <h1 className="theme-text-primary font-display text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="theme-text-secondary mt-4 text-base leading-7">{intro}</p>
        <div className="mt-8 space-y-8">{children}</div>
        {action && (
          <Link
            to={action.to}
            className="theme-btn-accent mt-10 inline-flex h-12 items-center rounded-xl px-6 text-sm font-semibold"
          >
            {action.label}
          </Link>
        )}
      </article>
    </>
  );
}

export function InfoSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-4">
      <h2 className="theme-text-primary text-xl font-bold">{title}</h2>
      <div className="theme-text-secondary mt-3 space-y-3 text-sm leading-7">{children}</div>
    </section>
  );
}

export function InfoList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}
