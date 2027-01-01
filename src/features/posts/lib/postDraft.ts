const DRAFT_KEY = "huntintown:post-draft";

// Files can't go into storage, so photos live here and survive sign-in within the app.
let draftImages: File[] = [];

export function saveDraft(draft: Record<string, unknown>, images: File[]): void {
  draftImages = images;
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Storage blocked: the draft just won't survive leaving the page.
  }
}

export function loadDraft<T>(): { draft: Partial<T>; images: File[] } | null {
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "null");
    return draft && typeof draft === "object" ? { draft, images: draftImages } : null;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  draftImages = [];
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // Nothing was stored.
  }
}
