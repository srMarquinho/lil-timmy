// Presenter for the Gaming Remote's Type-to-Talk modal:
// lets kids type a chat message or command instead of using their voice.

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type MouseEvent } from "react";
import { useEscapeKey } from "../../hooks/useEscapeKey.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import { REMOTE_LABELS } from "../../utils/remoteLabels.ts";

export interface RemoteTypeModalProps {
  open: boolean;
  onClose: () => void;
}

export function submitTypedMessage(
  rawText: string,
  submitText: (text: string) => Promise<void>,
  onClose: () => void
): boolean {
  const trimmed = rawText.trim();
  if (!trimmed) return false;
  onClose();
  void submitText(trimmed);
  return true;
}

export function usePresenter({ open, onClose }: RemoteTypeModalProps) {
  const language = useRobotStore((s) => s.settings.language);
  const submitText = useRobotStore((s) => s.submitText);
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEscapeKey(open, onClose);

  // Auto-focus the text box when the modal opens so you can start typing right away.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
  }, [open]);

  const labels = REMOTE_LABELS[language];

  const onChange = (ev: ChangeEvent<HTMLInputElement>) => {
    setText(ev.target.value);
  };

  const onSubmit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (submitTypedMessage(text, submitText, onClose)) {
      setText("");
    }
  };

  const onBackdropClick = (ev: MouseEvent<HTMLDivElement>) => {
    if (ev.target === ev.currentTarget) {
      onClose();
    }
  };

  return {
    open,
    title: labels.typeModalTitle,
    placeholder: labels.typeInputPlaceholder,
    inputAria: labels.typeInputAria,
    sendLabel: labels.typeSendLabel,
    closeLabel: labels.typeCloseLabel,
    text,
    isEmpty: text.trim().length === 0,
    inputRef,
    onChange,
    onSubmit,
    onClose,
    onBackdropClick,
  };
}
