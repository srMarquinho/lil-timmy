import { FaceStylePickerSection } from "./remote/FaceStylePickerSection.tsx";
import { PickerTileGrid } from "./remote/PickerTileGrid.tsx";
import { RemotePickerHeader } from "./remote/RemotePickerHeader.tsx";
import { usePresenter, type RemotePickerModalProps } from "./RemotePickerModal.presenter.ts";

export function RemotePickerModal(props: RemotePickerModalProps) {
  const {
    kind,
    isFaces,
    ariaLabel,
    onClose,
    onRandom,
    onReset,
    onBackdropClick,
  } = usePresenter(props);

  if (kind === null) return null;

  return (
    <div
      className="picker-modal-backdrop"
      role="presentation"
      onClick={onBackdropClick}
    >
      <div
        className="picker-modal"
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
      >
        <RemotePickerHeader
          kind={kind}
          onRandom={onRandom}
          onReset={onReset}
          onClose={onClose}
        />

        <div className="picker-modal-body">
          {isFaces && <FaceStylePickerSection />}
          <PickerTileGrid kind={kind} />
        </div>
      </div>
    </div>
  );
}
