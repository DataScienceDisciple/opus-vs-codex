import { useEffect, useId, type MouseEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

export function Modal({ open, title, onClose, children, footer }: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
      role="presentation"
      onMouseDown={handleBackdropClick}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-md border border-slate-700 bg-dashboard-card shadow-card"
      >
        <div className="flex items-center justify-between border-b border-slate-700 px-5 py-4">
          <h2 id={titleId} className="text-lg font-bold text-dashboard-text">
            {title}
          </h2>
          <Button
            variant="ghost"
            className="h-8 w-8 rounded-full p-0"
            onClick={onClose}
            aria-label="Close dialog"
          >
            ×
          </Button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto px-5 py-4">{children}</div>

        {footer ? (
          <div className="border-t border-slate-700 px-5 py-4">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}
