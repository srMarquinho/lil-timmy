import { useEffect, useRef, useState } from "react";
import { useAiStatus } from "../hooks/useAiStatus.ts";
import { useEscapeKey } from "../hooks/useEscapeKey.ts";
import { useRobotStore } from "../store/useRobotStore.ts";
import { REMOTE_LABELS } from "../utils/remoteLabels.ts";
import { SETTINGS_LABELS } from "../utils/settingsLabels.ts";

export function usePresenter() {
  const currentPerson = useRobotStore((s) => s.currentPerson);
  const remoteOpen = useRobotStore((s) => s.remoteOpen);
  const drawerOpen = useRobotStore((s) => s.drawerOpen);
  const isStandby = useRobotStore((s) => s.isStandby);
  const language = useRobotStore((s) => s.settings.language);
  const onOpenRemote = useRobotStore((s) => s.openRemote);
  const openSettings = useRobotStore((s) => s.openSettings);

  const [statusPopoverOpen, setStatusPopoverOpen] = useState(false);
  const statusAreaRef = useRef<HTMLDivElement | null>(null);

  const { overallStatus: brainStatus } = useAiStatus();

  const showAiIcon = !remoteOpen && !isStandby;
  const showStatusPopover = statusPopoverOpen && showAiIcon && !drawerOpen;

  useEscapeKey(showStatusPopover, () => setStatusPopoverOpen(false));

  useEffect(() => {
    if (!showStatusPopover) return;
    const onPointerDown = (ev: PointerEvent) => {
      const target = ev.target as Node | null;
      if (target && statusAreaRef.current?.contains(target)) return;
      setStatusPopoverOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [showStatusPopover]);

  return {
    currentPerson,
    remoteOpen,
    showAiIcon,
    showStatusPopover,
    statusAreaRef,
    brainStatus,
    remoteLabel: REMOTE_LABELS[language].openButton,
    settingsLabel: SETTINGS_LABELS[language].sheet.title,
    onOpenRemote: () => {
      setStatusPopoverOpen(false);
      onOpenRemote();
    },
    onOpenSettings: () => {
      setStatusPopoverOpen(false);
      openSettings();
    },
    onToggleStatusPopover: () => {
      setStatusPopoverOpen((open) => !open);
    },
  };
}
