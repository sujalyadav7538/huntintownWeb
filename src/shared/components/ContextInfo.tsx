import { Info } from "lucide-react";
import { useAppDialog } from "@/src/shared/components/layout/AppDialogProvider";

export const TRUST_SCORE_INFO =
  "Trust Score is a score out of 100 based on reviews (30%), profile completion (10%), helper activity (20%), requester activity (20%), and response times (20%). Helper and requester activity consider contact and completion.";

export const PROFILE_COMPLETION_INFO =
  "Profile completion reflects nine areas: name, title, location, bio, about, profile photo, skills, services, and a LinkedIn, GitHub or website link.";

export default function ContextInfo({
  title,
  message,
  className = "md:hidden",
}: {
  title: string;
  message: string;
  className?: string;
}) {
  const { showAlert } = useAppDialog();

  return (
    <button
      type="button"
      aria-label={`About ${title}`}
      className={`theme-text-muted inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:text-(--app-text) ${className}`}
      onClick={() => void showAlert(message, { title })}
    >
      <Info className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  );
}
