"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { Info } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { RegisterForm } from "@/components/auth/register-form";
import { useSound } from "@/components/sound-provider";
import type { Me } from "@/lib/site-client";

export type AuthMode = "login" | "register";

export interface AuthPanelProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onSignedIn: (me: Me) => void;
  reason?: string;
  initialUsername?: string;
}

const TABS: { mode: AuthMode; label: string }[] = [
  { mode: "login", label: "Đăng nhập" },
  { mode: "register", label: "Đăng ký" },
];

export function AuthPanel({
  mode,
  onModeChange,
  onSignedIn,
  reason,
  initialUsername = "",
}: AuthPanelProps) {
  const { playClick } = useSound();
  const still = useReducedMotion() ?? false;
  const baseId = useId();
  const [prefillUsername, setPrefillUsername] = useState(initialUsername);

  const selectMode = (next: AuthMode, username?: string) => {
    if (username !== undefined) setPrefillUsername(username);
    if (next !== mode) onModeChange(next);
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next: AuthMode = mode === "login" ? "register" : "login";
      playClick();
      selectMode(next);
      document.getElementById(`${baseId}-tab-${next}`)?.focus();
    }
  };

  const motionProps = still
    ? {}
    : {
        initial: { opacity: 0, y: 6 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -4 },
        transition: { duration: 0.18, ease: "easeOut" as const },
      };

  return (
    <div className="space-y-4">
      {reason && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-cyan/30 bg-cyan/10 px-3.5 py-2.5 text-xs leading-relaxed text-sky-100">
          <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-cyan" />
          <span>{reason}</span>
        </div>
      )}

      <div
        role="tablist"
        aria-label="Chế độ xác thực"
        className="grid grid-cols-2 gap-1 rounded-2xl border border-line bg-bg/70 p-1"
      >
        {TABS.map((tab) => {
          const active = mode === tab.mode;
          return (
            <button
              key={tab.mode}
              id={`${baseId}-tab-${tab.mode}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`${baseId}-panel-${tab.mode}`}
              tabIndex={active ? 0 : -1}
              onKeyDown={handleTabKeyDown}
              onClick={() => {
                playClick();
                selectMode(tab.mode);
              }}
              className={`cursor-pointer rounded-xl px-3 py-2 text-sm font-bold transition-all ${
                active
                  ? "bg-card text-white shadow-sm shadow-black/30 ring-1 ring-cyan/35"
                  : "text-muted hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {mode === "login" ? (
          <m.div
            key="login"
            id={`${baseId}-panel-login`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-login`}
            {...motionProps}
          >
            <LoginForm
              onSignedIn={onSignedIn}
              initialUsername={prefillUsername}
              onSwitchToRegister={() => selectMode("register")}
            />
          </m.div>
        ) : (
          <m.div
            key="register"
            id={`${baseId}-panel-register`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-register`}
            {...motionProps}
          >
            <RegisterForm
              onSwitchToLogin={(user) => selectMode("login", user)}
            />
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
