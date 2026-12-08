import { useRobotStore } from "../store/useRobotStore.ts";

export function usePresenter() {
  const currentPerson = useRobotStore((s) => s.currentPerson);
  const onOpenSettings = useRobotStore((s) => s.openSettings);

  return {
    currentPerson,
    onOpenSettings,
  };
}
