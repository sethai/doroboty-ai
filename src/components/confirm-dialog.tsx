"use client";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Icon, ppButton } from "@/components/pp";

/**
 * Panel & Piksel confirmation window: `.modal` on the Base UI `div[role=alertdialog]` + `.modal-backdrop`
 * (design.md §6.16, §9.5). The destructive action is `.btn-danger`, allowed inside a confirmation (K3).
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  pending,
  error,
  label = "Potwierdź",
}: {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
  pending: boolean;
  error?: string;
  label?: string;
}) {
  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(value) => {
        if (!pending) onOpenChange(value);
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="modal-backdrop" />
        <AlertDialog.Popup className="modal pp-root">
          <div className="modal-head">
            <AlertDialog.Title>{title}</AlertDialog.Title>
          </div>
          <div className="modal-body">
            <AlertDialog.Description>{description}</AlertDialog.Description>
            {error && (
              <div role="alert" className="notice notice-error">
                <span className="notice-icon">
                  <Icon name="error" />
                </span>
                <p className="notice-body">{error}</p>
              </div>
            )}
          </div>
          <div className="modal-foot">
            <AlertDialog.Close
              disabled={pending}
              render={<button type="button" className={ppButton({ variant: "secondary" })} />}
            >
              Anuluj
            </AlertDialog.Close>
            <button type="button" className="btn btn-danger" disabled={pending} onClick={onConfirm}>
              {pending ? "Zapisywanie…" : label}
            </button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
