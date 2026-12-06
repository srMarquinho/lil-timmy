import { usePresenter } from "./FaceCanvas.presenter.ts";

export function FaceCanvas() {
  const {
    canvasRef,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
  } = usePresenter();

  return (
    <canvas
      id="face-canvas"
      ref={canvasRef}
      aria-label="Robot face"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    />
  );
}
