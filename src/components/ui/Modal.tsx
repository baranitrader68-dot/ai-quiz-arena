import type { ReactNode } from "react";
import { Button } from "./Button";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  icon?: string;
}

export function Modal({ open, onClose, title, children, icon }: ModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="glass-strong relative w-full max-w-md animate-pop rounded-3xl p-6 shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 text-white/40 transition hover:text-white"
        >
          ✕
        </button>
        {(title || icon) && (
          <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-bold">
            {icon && <span className="text-2xl">{icon}</span>}
            {title}
          </h3>
        )}
        {children}
      </div>
    </div>
  );
}

export function ConfirmButtons({ onCancel, onConfirm, confirmLabel = "Confirm" }: { onCancel: () => void; onConfirm: () => void; confirmLabel?: string }) {
  return (
    <div className="mt-5 flex gap-3">
      <Button variant="secondary" onClick={onCancel} className="flex-1">
        Cancel
      </Button>
      <Button onClick={onConfirm} className="flex-1">
        {confirmLabel}
      </Button>
    </div>
  );
}
