import { useEffect, useRef } from "react";
import { AlertTriangle, Info } from "lucide-react";

function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  tone = "default",
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (open && dialog && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog?.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="dialog-title"
      aria-describedby="dialog-message"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <div className={`dialog__icon dialog__icon--${tone}`}>
        {tone === "danger" ? (
          <AlertTriangle size={28} strokeWidth={1.5} />
        ) : (
          <Info size={28} strokeWidth={1.5} />
        )}
      </div>

      <h3 id="dialog-title">{title}</h3>

      <p id="dialog-message">{message}</p>

      <div className="dialog__actions">
        <button
          type="button"
          className="btn btn-outline"
          onClick={onCancel}
          autoFocus
        >
          Go Back
        </button>

        <button
          type="button"
          className={`btn ${tone === "danger" ? "btn-danger" : "btn-primary"}`}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}

export default ConfirmDialog;
