// Presenter for the Settings drawer shell: open/close state and name drafts committed on close.

import { useState } from "react";
import { useRobotStore } from "../store/useRobotStore.ts";

// Pure draft-input helpers so kids can clear the Robot Name / Owner Name box
// or type spaces between words without it snapping back to the default mid-edit.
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

export function usePresenter() {
  const open = useRobotStore((s) => s.drawerOpen);
  const robotName = useRobotStore((s) => s.settings.robotName);
  const ownerName = useRobotStore((s) => s.settings.ownerName);

  const closeSettings = useRobotStore((s) => s.closeSettings);
  const updateName = useRobotStore((s) => s.updateName);
  const updateOwnerName = useRobotStore((s) => s.updateOwnerName);

  const [robotNameDraft, setRobotNameDraft] = useState<string | null>(null);
  const [ownerNameDraft, setOwnerNameDraft] = useState<string | null>(null);

  const robotNameValue = getNameInputValue(robotNameDraft, robotName);
  const ownerNameValue = getNameInputValue(ownerNameDraft, ownerName);

  const onUpdateName = (nextValue: string) => {
    setRobotNameDraft(applyNameDraftChange(nextValue, updateName));
  };

  const onCommitName = () => {
    if (robotNameDraft !== null) {
      setRobotNameDraft(commitNameDraft(robotNameDraft, updateName));
    }
  };

  const onUpdateOwnerName = (nextValue: string) => {
    setOwnerNameDraft(applyNameDraftChange(nextValue, updateOwnerName));
  };

  const onCommitOwnerName = () => {
    if (ownerNameDraft !== null) {
      setOwnerNameDraft(commitNameDraft(ownerNameDraft, updateOwnerName));
    }
  };

  const onClose = () => {
    onCommitName();
    onCommitOwnerName();
    closeSettings();
  };

  return {
    open,
    robotNameValue,
    ownerNameValue,
    onUpdateName,
    onCommitName,
    onUpdateOwnerName,
    onCommitOwnerName,
    onClose,
  };
}
