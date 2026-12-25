"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { AuthPanel, type AuthMode } from "@/components/auth/auth-panel";
import type { Me } from "@/lib/site-client";

export interface AuthModalProps {
  open: boolean;
  mode: AuthMode;
  reason?: string;
  sessionKey: number;
  onModeChange: (mode: AuthMode) => void;
  onSignedIn: (me: Me) => void;
  onClose: () => void;
}

export function AuthModal({
  open,
  mode,
  reason,
  sessionKey,
  onModeChange,
  onSignedIn,
  onClose,
}: AuthModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const title =
    mode === "login" ? "Đăng nhập tài khoản game" : "Đăng ký tài khoản game";

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="auth-modal-title"
      className="m-auto max-h-[90dvh] w-[min(28rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl border border-line bg-surface p-5 text-text shadow-2xl shadow-black/60 backdrop:bg-black/75 backdrop:backdrop-blur-sm sm:p-6"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2
            id="auth-modal-title"
            className="m-0 text-lg font-extrabold tracking-tight text-white"
          >
            {title}
          </h2>
          <p className="mt-0.5 mb-0 text-xs text-muted">
            BangBang Flash · Dùng chung tài khoản với trong game
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng hộp thoại đăng nhập"
          className="inline-flex h-8.5 w-8.5 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line bg-card text-muted transition-colors hover:border-slate-500 hover:bg-card-hover hover:text-white"
        >
          <X aria-hidden className="h-4 w-4" />
        </button>
      </div>

      {open && (
        <AuthPanel
          key={sessionKey}
          mode={mode}
          reason={reason}
          onModeChange={onModeChange}
          onSignedIn={onSignedIn}
        />
      )}
    </dialog>
  );
}
