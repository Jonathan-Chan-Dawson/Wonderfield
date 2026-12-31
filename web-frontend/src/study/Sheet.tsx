import { useLayoutEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export default function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    const trigger = document.activeElement;
    node.showModal();
    return () => {
      // Close before React detaches the dialog. Otherwise Chromium may leave
      // keyboard focus on the document behind the stop sheet.
      node.close();
      if (document.activeElement === document.body && trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="lg-sheet"
      aria-labelledby={titleId}
      onCancel={(event) => {
        // A nested exercise owns Escape. Leave its parent and the draft open.
        event.stopPropagation();
        event.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <header>
          <h2 id={titleId}>{title}</h2>
          <button type="button" aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
