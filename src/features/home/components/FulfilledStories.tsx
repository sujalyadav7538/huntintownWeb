import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { apiFetchJSON } from "@/src/shared/lib/api";
import { getCategoryPresentation } from "@/src/shared/lib/postConstants";

interface Story {
  _id: string;
  title: string;
  category: string;
  city: string;
  rating: number;
  comment: string;
}

/** Real completed jobs only: the section is absent until there is one to show. */
export default function FulfilledStories() {
  const [data, setData] = useState<{ completedCount: number; stories: Story[] } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    apiFetchJSON<{ completedCount: number; stories: Story[] }>("/api/data/stories", {
      signal: controller.signal,
    })
      .then(setData)
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  if (!data?.stories.length) return null;

  return (
    <section className="py-8 lg:py-12" aria-labelledby="stories-title">
      <div className="mb-6 text-center">
        <h2 id="stories-title" className="theme-text-primary text-2xl font-black sm:text-4xl">
          Done through HuntInTown
        </h2>
        <p className="theme-text-muted mt-3 text-sm sm:text-base">
          {data.completedCount} {data.completedCount === 1 ? "requirement" : "requirements"}{" "}
          completed so far. Here is what requesters said.
        </p>
      </div>
      <ul className="mx-auto flex max-w-5xl flex-wrap justify-center gap-3 lg:gap-4">
        {data.stories.map((story) => (
          <li key={story._id} className="landing-card w-full rounded-2xl p-5 sm:max-w-sm">
            <p className="flex items-center gap-1 text-sm font-semibold text-amber-400">
              <Star className="h-4 w-4 fill-current" aria-hidden="true" />
              {story.rating}/5
            </p>
            <blockquote className="theme-text-primary mt-2 wrap-anywhere text-sm leading-6">
              “{story.comment}”
            </blockquote>
            <p className="theme-text-muted mt-3 text-xs leading-5">
              {story.title}
              <br />
              {[getCategoryPresentation(story.category).label, story.city].filter(Boolean).join(", ")}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
