"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AuthModal } from "@/components/auth/auth-modal";
import type { AuthMode } from "@/components/auth/auth-panel";
import { siteApi, type Me, type OwnReview } from "@/lib/site-client";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface OpenAuthOptions {
  reason?: string;
  onSuccess?: (me: Me) => void;
}

export interface AuthContextValue {
  status: AuthStatus;
  me: Me | null;
  player: Me["player"];
  review: OwnReview | null;
  openAuth: (mode?: AuthMode, options?: OpenAuthOptions) => void;
  closeAuth: () => void;
  setSignedIn: (me: Me) => void;
  signOut: () => Promise<void>;
  refresh: () => Promise<Me | null>;
  handleSessionExpired: (options?: OpenAuthOptions) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [me, setMe] = useState<Me | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<AuthMode>("login");
  const [modalReason, setModalReason] = useState<string | undefined>(undefined);
  const [sessionKey, setSessionKey] = useState(0);
  const onSuccessRef = useRef<((me: Me) => void) | undefined>(undefined);

  const applyMe = useCallback((next: Me | null) => {
    if (next?.player) {
      setMe(next);
      setStatus("authenticated");
    } else {
      setMe(null);
      setStatus("unauthenticated");
    }
  }, []);

  useEffect(() => {
    let active = true;
    siteApi<Me>("me")
      .then((next) => {
        if (active) applyMe(next);
      })
      .catch(() => {
        if (active) applyMe(null);
      });
    return () => {
      active = false;
    };
  }, [applyMe]);

  const openAuth = useCallback(
    (mode: AuthMode = "login", options?: OpenAuthOptions) => {
      onSuccessRef.current = options?.onSuccess;
      setModalMode(mode);
      setModalReason(options?.reason);
      setSessionKey((k) => k + 1);
      setModalOpen(true);
    },
    []
  );

  const closeAuth = useCallback(() => {
    onSuccessRef.current = undefined;
    setModalOpen(false);
    setModalReason(undefined);
  }, []);

  const setSignedIn = useCallback(
    (next: Me) => {
      applyMe(next);
    },
    [applyMe]
  );

  const handleModalSignedIn = useCallback(
    (next: Me) => {
      const callback = onSuccessRef.current;
      onSuccessRef.current = undefined;
      applyMe(next);
      setModalOpen(false);
      setModalReason(undefined);
      callback?.(next);
    },
    [applyMe]
  );

  const signOut = useCallback(async () => {
    await siteApi("logout", {});
    applyMe(null);
  }, [applyMe]);

  const refresh = useCallback(async (): Promise<Me | null> => {
    try {
      const next = await siteApi<Me>("me");
      applyMe(next);
      return next;
    } catch {
      applyMe(null);
      return null;
    }
  }, [applyMe]);

  const handleSessionExpired = useCallback(
    (options?: OpenAuthOptions) => {
      applyMe(null);
      openAuth("login", {
        reason:
          options?.reason ??
          "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.",
        onSuccess: options?.onSuccess,
      });
    },
    [applyMe, openAuth]
  );

  return (
    <AuthContext.Provider
      value={{
        status,
        me,
        player: me?.player ?? null,
        review: me?.review ?? null,
        openAuth,
        closeAuth,
        setSignedIn,
        signOut,
        refresh,
        handleSessionExpired,
      }}
    >
      {children}
      <AuthModal
        open={modalOpen}
        mode={modalMode}
        reason={modalReason}
        sessionKey={sessionKey}
        onModeChange={setModalMode}
        onSignedIn={handleModalSignedIn}
        onClose={closeAuth}
      />
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }
  return ctx;
}
