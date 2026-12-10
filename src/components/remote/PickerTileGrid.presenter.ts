// Presenter for the scrollable Expressions / Voices tile grid in the picker modal.

import {
  EXPRESSIONS,
  EXPRESSION_META,
  getVoicePresetMeta,
} from "../../robot/i18n.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import type { Expression } from "../../types.ts";
import { REMOTE_LABELS } from "../../utils/remoteLabels.ts";
import type { RemotePickerKind } from "../RemotePickerModal.presenter.ts";

export interface PickerTileGridProps {
  kind: RemotePickerKind;
}

interface PickerTileItem {
  key: string;
  emoji: string;
  label: string;
  active: boolean;
}

export function usePresenter({ kind }: PickerTileGridProps) {
  const language = useRobotStore((s) => s.settings.language);
  const expression = useRobotStore((s) => s.expression);
  const voicePreset = useRobotStore((s) => s.settings.voicePreset);
  const voicePresetsMap = useRobotStore((s) => s.settings.voicePresets);
  const onSelectExpression = useRobotStore((s) => s.selectExpression);
  const onSelectVoice = useRobotStore((s) => s.selectVoice);

  const labels = REMOTE_LABELS[language];
  const isFaces = kind === "faces";

  const items: PickerTileItem[] = isFaces
    ? EXPRESSIONS.map((exp) => {
        const meta = EXPRESSION_META[exp];
        return {
          key: exp,
          emoji: meta.emoji,
          label: meta[language],
          active: expression === exp,
        };
      })
    : Object.keys(voicePresetsMap).map((preset) => {
        const meta = getVoicePresetMeta(preset);
        return {
          key: preset,
          emoji: meta.emoji,
          label: meta[language],
          active: voicePreset === preset,
        };
      });

  const onSelectItem = (key: string) => {
    if (isFaces) {
      onSelectExpression(key as Expression);
      return;
    }
    onSelectVoice(key);
  };

  return {
    ariaLabel: isFaces ? labels.facesAria : labels.voicesAria,
    sectionTitle: isFaces ? labels.expressionsLabel : null,
    items,
    onSelectItem,
  };
}
