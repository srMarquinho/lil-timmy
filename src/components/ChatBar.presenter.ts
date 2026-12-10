import { useAiStatus } from "../hooks/useAiStatus.ts";
import { useRobotStore } from "../store/useRobotStore.ts";

export function usePresenter() {
  const speechText = useRobotStore((s) => s.speechText);
  const isStandby = useRobotStore((s) => s.isStandby);
  const { replyTag } = useAiStatus();

  return {
    speechText,
    replyTag: !isStandby && speechText ? replyTag : null,
  };
}
