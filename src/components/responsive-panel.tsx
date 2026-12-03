import { useState, useSyncExternalStore, type ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Icon, ppButton } from "@/components/pp";

const query = "(max-width: 850px)";
function subscribe(notify: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}
/**
 * Inline on desktop; on narrow screens a Panel & Piksel `.drawer` (design.md §6.16–6.17) built on the
 * Base UI dialog (`div[role=dialog]` + `.modal-backdrop`, §9.5), which owns focus and Escape.
 */
export function ResponsivePanel({
  title,
  description,
  children,
  resultCount,
}: {
  title: string;
  description: string;
  children: ReactNode;
  resultCount: number;
}) {
  const mobile = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
  const [open, setOpen] = useState(false);
  if (!mobile) return children;
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        render={
          <button type="button" className={ppButton({ variant: "secondary", compact: true })} />
        }
      >
        <Icon name="filter" />
        {title}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="modal-backdrop" />
        <Dialog.Popup className="drawer pp-root">
          <div className="modal-head">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close
              render={<button type="button" className="icon-btn" aria-label="Zamknij filtry" />}
            >
              <Icon name="close" />
            </Dialog.Close>
          </div>
          <div className="modal-body">
            <Dialog.Description className="field-hint">{description}</Dialog.Description>
            {children}
          </div>
          <div className="modal-foot">
            <Dialog.Close render={<button type="button" className={ppButton({ full: true })} />}>
              Pokaż {resultCount} ofert
            </Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
