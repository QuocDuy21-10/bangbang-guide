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

/** `message` is ready to show; `code` is the server's (AUTH, SESSION, NO_CHARACTER, RATE_LIMIT, ...). */
export class SiteApiError extends Error {
  readonly code: string;
  /** Set with code TURNSTILE: send the form again with a token for this key. */
  readonly siteKey?: string;

  constructor(code: string, message: string, siteKey?: string) {
    super(message);
    this.code = code;
    this.siteKey = siteKey;
  }
}

export const errorText = (err: unknown): string =>
  err instanceof SiteApiError ? err.message : "Có lỗi xảy ra, thử lại sau.";

/** Browser only: straight to the game server with its bb_site cookie. A body makes it a POST; a Blob goes as it is. */
export async function siteApi<T>(path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${GAME_URL}/api/site/${path}`, {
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
      data?.siteKey
    );
  }
  return data as T;
}
