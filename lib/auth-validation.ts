/** Pure client-side validation rules matching bangbang/server account & register rules. */

export const USERNAME_RE = /^[a-z0-9_]{4,20}$/;
export const PASSWORD_MIN = 6;
export const PASSWORD_MAX = 64;
export const REG_CODE_RE = /^[A-Z0-9-]{6,32}$/;
export const CAPTCHA_RE = /^\d{4}$/;

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function normalizeRegCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function validateUsername(raw: string): string | null {
  const username = normalizeUsername(raw);
  if (!USERNAME_RE.test(username)) {
    return "Tên tài khoản dài 4–20 ký tự, chỉ gồm a–z, 0–9 và dấu _.";
  }
  return null;
}

export function validatePassword(
  password: string,
  username: string
): string | null {
  const normalized = normalizeUsername(username);
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
    return `Mật khẩu dài ${PASSWORD_MIN}–${PASSWORD_MAX} ký tự.`;
  }
  if (normalized && password.toLowerCase() === normalized) {
    return "Mật khẩu không được trùng tên tài khoản.";
  }
  return null;
}

export function validateConfirmPassword(
  password: string,
  confirm: string
): string | null {
  if (!confirm || password !== confirm) {
    return "Mật khẩu nhập lại không khớp.";
  }
  return null;
}

export function validateRegCode(
  raw: string,
  required: boolean
): string | null {
  if (!required) return null;
  const code = normalizeRegCode(raw);
  if (!REG_CODE_RE.test(code)) {
    return "Mã đăng ký gồm 6–32 ký tự A–Z, 0–9 hoặc dấu -.";
  }
  return null;
}

export function validateCaptcha(raw: string): string | null {
  if (!CAPTCHA_RE.test(raw.trim())) {
    return "Mã xác nhận gồm đúng 4 chữ số.";
  }
  return null;
}

/** Allow only same-origin relative paths for post-login redirects. */
export function safeNextPath(
  raw: string | null | undefined,
  fallback = "/"
): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
    return fallback;
  }
  return raw;
}
