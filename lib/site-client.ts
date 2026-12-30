import type { BugArea } from "@/data/bug-places";
import { GAME_URL } from "@/data/game-content";

export interface OwnReview {
  stars: number;
  body: string;
  status: "pending" | "visible" | "hidden";
}

export interface Me {
  player: { name: string; level: number; section: number } | null;
  review: OwnReview | null;
  /** Set while the account's review still has its spins to take; a game server without the gift leaves it out. */
  reviewGift?: { spins: number; minLevel: number } | null;
}

export interface OwnBug {
  id: number;
  area: BugArea;
  place: string;
  status: "pending" | "approved" | "fixing" | "fixed" | "rejected";
  at: string;
  images: number;
}

/** The daily check-in as the game server sees it; every day is a YYYY-MM-DD of UTC+7. */
export interface CheckinState {
  open: boolean;
  today: string;
  /** The days checked in, of the month asked for. */
  days: string[];
  streak: number;
  spins: number;
  minLevel: number;
}

/** One prize of a spin; `owned` is a skin the character already has, for which coins were mailed. */
export interface SpinPrize {
  prize: string;
  owned?: boolean;
}

export interface RegisterCaptcha {
  id: string;
  png: string;
  regcode: boolean;
}

export interface RegisterResult {
  username: string;
}

/** `message` is ready to show; `code` is the server's (AUTH, SESSION, NO_CHARACTER, RATE_LIMIT, ...). */
export class SiteApiError extends Error {
  readonly code: string;
  /** Set with code TURNSTILE: send the form again with a token for this key. */
  readonly siteKey?: string;
  /** Set by /api/register when the captcha was consumed and must be reloaded. */
  readonly renew?: boolean;

  constructor(
    code: string,
    message: string,
    siteKey?: string,
    renew?: boolean
  ) {
    super(message);
    this.code = code;
    this.siteKey = siteKey;
    this.renew = renew;
  }
}

export const errorText = (err: unknown): string =>
  err instanceof SiteApiError ? err.message : "Có lỗi xảy ra, thử lại sau.";

async function gameFetch<T>(url: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      credentials: "include",
      ...(body === undefined
        ? {}
        : {
            method: "POST",
            headers: {
              "content-type":
                body instanceof Blob ? body.type : "application/json",
            },
            body: body instanceof Blob ? body : JSON.stringify(body),
          }),
    });
  } catch {
    throw new SiteApiError(
      "NETWORK",
      "Không kết nối được máy chủ game, thử lại sau."
    );
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok) {
    throw new SiteApiError(
      data?.code ?? "SERVER",
      data?.error ?? "Máy chủ đang bận, thử lại sau.",
      data?.siteKey,
      Boolean(data?.renew)
    );
  }
  return data as T;
}

/** Browser only: straight to the game server with its bb_site cookie. A body makes it a POST; a Blob goes as it is. */
export function siteApi<T>(path: string, body?: unknown): Promise<T> {
  return gameFetch<T>(`${GAME_URL}/api/site/${path}`, body);
}

/** Browser only: straight to /api/register on the game server so player IP stays intact. */
export function registerApi<T>(path: string, body?: unknown): Promise<T> {
  const suffix = path ? `/${path}` : "";
  return gameFetch<T>(`${GAME_URL}/api/register${suffix}`, body);
}
