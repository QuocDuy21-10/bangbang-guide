import { SiteApiError } from "@/lib/site-client";

const API =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const QUIET_MS = 20_000;
const CLICK_MS = 120_000;

interface TurnstileApi {
  render(slot: HTMLElement, options: Record<string, unknown>): string;
  remove(id: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<void> | null = null;

function load(): Promise<void> {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = API;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      loading = null;
      reject(new Error("turnstile script blocked"));
    };
    document.head.append(script);
  });
  return loading;
}

/** A Cloudflare Turnstile token. `slot` stays empty unless Cloudflare wants the visitor to click. */
export async function askTurnstile(
  slot: HTMLElement,
  siteKey: string
): Promise<string> {
  let id: string | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await load();
    return await new Promise<string>((resolve, reject) => {
      const fail = () => reject(new Error("turnstile gave no token"));
      timer = setTimeout(fail, QUIET_MS);
      id = window.turnstile!.render(slot, {
        sitekey: siteKey,
        appearance: "interaction-only",
        language: "vi",
        callback: resolve,
        "error-callback": () => {
          fail();
          return true;
        },
        "before-interactive-callback": () => {
          clearTimeout(timer);
          timer = setTimeout(fail, CLICK_MS);
        },
      });
    });
  } catch {
    throw new SiteApiError(
      "TURNSTILE",
      "Không tải được khung xác minh. Tắt chặn quảng cáo hoặc đổi mạng rồi thử lại."
    );
  } finally {
    clearTimeout(timer);
    if (id !== undefined) window.turnstile?.remove(id);
  }
}
