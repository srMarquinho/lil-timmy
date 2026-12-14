import { CloseIcon, MessageBubbleIcon, SendIcon } from "../icons/index.tsx";
import { usePresenter, type RemoteTypeModalProps } from "./RemoteTypeModal.presenter.ts";

export function RemoteTypeModal(props: RemoteTypeModalProps) {
  const {
    open,
    title,
    placeholder,
    inputAria,
    sendLabel,
    closeLabel,
    text,
    isEmpty,
    inputRef,
    onChange,
    onSubmit,
    onClose,
    onBackdropClick,
  } = usePresenter(props);

  if (!open) return null;

  return (
    <div
      className="picker-modal-backdrop type-modal-backdrop"
      role="presentation"
      onClick={onBackdropClick}
    >
      <div
        className="type-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="type-modal-header">
          <div className="type-modal-title">
            <MessageBubbleIcon size={18} />
            <h2>{title}</h2>
          </div>
          <button
            className="btn-hud btn-icon"
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <form className="type-modal-form" onSubmit={onSubmit}>
          <input
            ref={inputRef}
            className="type-modal-input"
            type="text"
            value={text}
            onChange={onChange}
            placeholder={placeholder}
            aria-label={inputAria}
            autoComplete="off"
            enterKeyHint="send"
          />
          <button
            className="btn-primary type-modal-send"
            type="submit"
            disabled={isEmpty}
          >
            <SendIcon size={16} />
            <span>{sendLabel}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
