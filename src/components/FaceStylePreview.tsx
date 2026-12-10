import { usePresenter, type FaceStylePreviewProps } from "./FaceStylePreview.presenter.ts";

export function FaceStylePreview(props: FaceStylePreviewProps) {
  const { canvasRef } = usePresenter(props);

  return <canvas ref={canvasRef} className="picker-style-canvas" aria-hidden="true" />;
}
