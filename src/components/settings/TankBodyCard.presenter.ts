// Presenter for the Tank Body & Table-Edge Safety card (BLE connect, edge test & D-pad).

import { useRobotStore } from "../../store/useRobotStore.ts";

export function usePresenter() {
  const bleConnected = useRobotStore((s) => s.bleConnected);
  const toggleBle = useRobotStore((s) => s.toggleBle);
  const onSimEdge = useRobotStore((s) => s.simEdge);
  const onManualMove = useRobotStore((s) => s.manualMove);

  return {
    bleConnected,
    onToggleBle: () => void toggleBle(),
    onSimEdge,
    onManualMove,
  };
}
