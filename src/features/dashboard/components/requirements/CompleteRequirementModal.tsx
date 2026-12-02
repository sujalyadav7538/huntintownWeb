import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { apiFetchJSON } from "@/src/shared/lib/api";
import DashboardModal from "../DashboardModal";
import type { DashboardPost } from "../types";
import { Avatar } from "./RequirementUI";

interface ContactedHelper {
  _id: string;
  responseId: string;
  name: string;
  avatar?: string;
  role?: string;
}

export default function CompleteRequirementModal({
  post,
  onClose,
  onConfirm,
}: {
  post: DashboardPost;
  onClose: () => void;
  onConfirm: (responseIds: string[]) => Promise<void>;
}) {
  const [helpers, setHelpers] = useState<ContactedHelper[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [withoutHelper, setWithoutHelper] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    apiFetchJSON<{ helpers: ContactedHelper[] }>(`/api/rating/post/${post._id}/helpers`)
      .then((data) => {
        if (active) setHelpers(data.helpers);
      })
      .catch((cause) => {
        if (active) setLoadError(cause instanceof Error ? cause.message : "Could not load helpers.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [post._id]);

  const submit = async () => {
    setSubmitting(true);
    setError("");
    try {
      await onConfirm(selected);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not complete the requirement.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardModal
      title="Complete requirement"
      subtitle={post.title}
      onClose={() => { if (!submitting) onClose(); }}
      closeOnEscape={!submitting}
      hideHeaderControls={submitting}
      mobileDrawer
      contentClassName="flex flex-col overflow-hidden"
    >
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
        <p className="theme-text-secondary text-sm">
          Select everyone who helped complete this requirement. Only selected helpers and you can review each other. Completion is final and cannot be reopened.
        </p>
        {loading ? (
          <p className="theme-text-muted flex items-center gap-2 text-xs"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading helpers</p>
        ) : (
          <>
            {helpers.length === 0 && !loadError && (
              <p className="theme-text-muted text-sm">You haven’t started a conversation with any helpers.</p>
            )}
            {helpers.map((helper) => (
              <label key={helper.responseId} className="theme-panel-soft flex cursor-pointer items-center gap-3 rounded-md border p-3">
                <input
                  type="checkbox"
                  checked={selected.includes(helper.responseId)}
                  onChange={(event) => {
                    setSelected((previous) => event.target.checked
                      ? [...previous, helper.responseId]
                      : previous.filter((id) => id !== helper.responseId));
                    setWithoutHelper(false);
                  }}
                  className="h-4 w-4 accent-[#FF3F3F]"
                />
                <span aria-hidden="true"><Avatar name={helper.name} src={helper.avatar} /></span>
                <span className="min-w-0">
                  <span className="theme-text-primary block truncate text-sm font-semibold">{helper.name}</span>
                  {helper.role && <span className="theme-text-muted block text-xs">{helper.role}</span>}
                </span>
              </label>
            ))}
            {selected.length === 0 && !loadError && (
              <label className="theme-text-secondary flex cursor-pointer items-start gap-2 text-sm">
                <input type="checkbox" checked={withoutHelper} onChange={(event) => setWithoutHelper(event.target.checked)} className="mt-0.5 h-4 w-4 accent-[#FF3F3F]" />
                I completed this without a helper.
              </label>
            )}
          </>
        )}
        {(loadError || error) && <p role="alert" className="text-xs text-red-400">{loadError || error}</p>}
      </div>
      <footer className="theme-divider flex justify-end gap-2 border-t px-5 py-4">
        <button type="button" onClick={onClose} disabled={submitting} className="theme-text-muted theme-hover-soft rounded-md px-3 py-2 text-xs font-semibold disabled:opacity-50">Cancel</button>
        <button type="button" onClick={() => void submit()} disabled={loading || Boolean(loadError) || submitting || (selected.length === 0 && !withoutHelper)} className="inline-flex items-center gap-2 rounded-md bg-[#FF3F3F] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#e53535] disabled:opacity-50">
          {submitting && <LoaderCircle className="h-3.5 w-3.5 animate-spin" />} Mark completed
        </button>
      </footer>
    </DashboardModal>
  );
}
