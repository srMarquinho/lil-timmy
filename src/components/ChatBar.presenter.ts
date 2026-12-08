import { useRobotStore } from "../store/useRobotStore.ts";

export function usePresenter() {
  const speechText = useRobotStore((s) => s.speechText);

  return {
    speechText,
  };
}
