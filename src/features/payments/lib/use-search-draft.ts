import { useState } from "react";

/** The text in the search input. It follows the submitted search when that changes, such as after a clear. */
export function useSearchDraft(submitted: string) {
  const [draft, setDraft] = useState(submitted);
  const [lastSubmitted, setLastSubmitted] = useState(submitted);

  // Without this, the input keeps the old text after Clear Filters, back or forward, because useState reads `submitted` only once.
  if (submitted !== lastSubmitted) {
    setLastSubmitted(submitted);
    setDraft(submitted);
  }

  return [draft, setDraft] as const;
}
