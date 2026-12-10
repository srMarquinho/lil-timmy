// Draft text-field hook so kids can clear a name box or type spaces between
// words without it snapping back to the default mid-edit.

import { useState } from "react";

export function getNameInputValue(draft: string | null, saved: string): string {
  return draft ?? saved;
}

export function applyNameDraftChange(
  nextValue: string,
  saveName: (name: string) => void
): string {
  if (nextValue.trim()) {
    saveName(nextValue);
  }
  return nextValue;
}

export function commitNameDraft(
  draft: string | null,
  saveName: (name: string) => void
): null {
  if (draft !== null) {
    saveName(draft);
  }
  return null;
}

export function useDraftTextField(saved: string, save: (nextValue: string) => void) {
  const [draft, setDraft] = useState<string | null>(null);

  const onChange = (nextValue: string) => {
    setDraft(applyNameDraftChange(nextValue, save));
  };

  const onCommit = () => {
    if (draft !== null) {
      setDraft(commitNameDraft(draft, save));
    }
  };

  return {
    value: getNameInputValue(draft, saved),
    onChange,
    onCommit,
  };
}
