# Unified Auth System (Modal + Dedicated Pages) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hợp nhất toàn bộ luồng Đăng nhập & Đăng ký vào một hệ thống dùng chung (`AuthProvider` + `AuthPanel` + `AuthModal` + trang `/dang-nhap`, `/dang-ky`), đồng bộ trạng thái tài khoản trên toàn site và mở CORS `/api/register/` phía `bangbang/server`.

**Architecture:** `AuthProvider` bọc `app/layout.tsx`, gọi `GET /api/site/me` 1 lần và điều khiển `AuthModal` (dùng `<dialog>` native). Một component lõi `AuthPanel` (gồm `LoginForm` và `RegisterForm`) được tái sử dụng cho cả `AuthModal` và hai trang `/dang-nhap`, `/dang-ky`. Các tính năng (`SiteHeader`, `CheckinEvent`, `BugReport`, `ReviewForm`) đọc `useAuth()`, hiển thị đúng trạng thái khách và mở `AuthModal` tại chỗ thay vì chuyển trang hay nhúng form cũ.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, `motion/react`, `lucide-react`, NestJS (`bangbang/server`), Jest (`bangbang/server`), Node built-in test runner (`node --test`).

**Spec:** [2026-12-25-unified-auth-design.md](file:///Users/dinhduy/Workspace/bangbang-guide/docs/superpowers/specs/2026-12-25-unified-auth-design.md)

## Global Constraints

- Không hardcode URL/domain/secret: đọc `GAME_URL` từ `@/data/game-content` và `SITE_URL` từ `@/data/seo`.
- Không proxy `/api/register` qua Next.js Route Handler (tránh gom IP làm kích hoạt `IP_ALREADY_REGISTERED`).
- Không gắn `SiteOriginGuard` vào `RegisterController` phía `bangbang/server` (client game Godot không gửi `Origin`).
- Quy tắc validate khớp server: `username` khớp `/^[a-z0-9_]{4,20}$/` (sau trim + lowercase), `password` dài `6–64` ký tự và `password.toLowerCase() !== username`, `regCode` khớp `/^[A-Z0-9-]{6,32}$/` (sau trim + uppercase), `captcha` gồm 4 chữ số.
- Mọi input dùng `text-base` (tránh iOS auto-zoom), tôn trọng `useReducedMotion()`, dùng bảng màu hiện có (`--bg`, `--surface`, `--card`, `--cyan`, `--accent`, `--gold`, `--line`).

## Review Focus

1. **Open-redirect qua `?next=` trên `/dang-nhap`:** `?next=//evil.com`, `?next=https://evil.com`, hoặc `?next=javascript:alert(1)` phải fallback về `/` (kiểm thử trong Task 2 & áp dụng ở Task 5).
2. **Không tiêu thụ/làm mới nhầm captcha khi server trả `TURNSTILE` trên Đăng ký:** Lần gửi lại kèm `turnstile` phải giữ nguyên `captchaId` + `captcha`; chỉ gọi lại captcha khi lỗi có `renew: true` (Task 3).
3. **Bảo toàn nháp khi chưa đăng nhập hoặc hết phiên (`SESSION`):** Trên `/bao-loi` (`area`, `place`, `body`, `shots`) và `ReviewForm` (`stars`, `body`), mở `AuthModal` và đăng nhập xong không được xóa nháp (Task 7).
4. **Trải nghiệm `NO_CHARACTER`:** Khi đăng nhập gặp `code === "NO_CHARACTER"` (hoặc ngay sau khi đăng ký thành công), hiển thị callout rõ ràng có nút mở `GAME_URL` tạo nhân vật (Task 3).
5. **Không race-condition & không giật layout (CLS):** Hủy/bỏ qua callback khi `AuthModal` đóng hoặc người dùng chuyển tab giữa chừng; `SiteHeader` dùng placeholder cố định kích thước khi `status === "loading"` (Task 4 & Task 6).

---

### Task 1: Mở rộng CORS `/api/register/` phía `bangbang/server`

**Files:**
- Modify: `/Users/dinhduy/Workspace/bangbang/server/apps/login/src/site/origin.ts:10-16`
- Modify: `/Users/dinhduy/Workspace/bangbang/server/apps/login/src/site/origin.spec.ts:20-39`

**Interfaces:**
- Produces: CORS header `Access-Control-Allow-Origin: SITE_ORIGIN` với `credentials: true` cho mọi path bắt đầu bằng `/api/site/` hoặc `/api/register/` (bao gồm `/api/register`, `/api/register/captcha`, `/api/register/status`).

- [ ] **Step 1: Viết test thất bại trong `origin.spec.ts`**

Cập nhật `origin.spec.ts`:
- Trong case mở CORS: kiểm tra `cors('/api/site/me')`, `cors('/api/register')`, `cors('/api/register/captcha')` đều trả `{ origin: SITE, credentials: true }`.
- Kiểm tra `/api/registerx`, `/api/auth`, `/api/admin/auth`, `/api/sitex` đều trả `{ origin: false }`.
- Trong case không có `SITE_ORIGIN`: kiểm tra cả `cors('/api/site/me')` và `cors('/api/register/captcha')` đều trả `{ origin: false }`.

- [ ] **Step 2: Chạy test xác nhận thất bại**

Run: `cd /Users/dinhduy/Workspace/bangbang/server && npm test -- apps/login/src/site/origin.spec.ts`
Expected: FAIL vì `/api/register` đang trả `{ origin: false }`.

- [ ] **Step 3: Cập nhật `siteCors` trong `origin.ts`**

Tách điều kiện `isSiteCorsPath(path: string): boolean` trả `path.startsWith('/api/site/') || path === '/api/register' || path.startsWith('/api/register/')` và dùng trong `siteCors`. Giữ nguyên `SiteOriginGuard`.

- [ ] **Step 4: Chạy test & typecheck phía server**

Run: `cd /Users/dinhduy/Workspace/bangbang/server && npm test -- apps/login/src/site/origin.spec.ts && npm run typecheck`
Expected: PASS toàn bộ test `origin.spec.ts` và 0 lỗi TypeScript.

- [ ] **Step 5: Commit phía `bangbang/server`**

```bash
cd /Users/dinhduy/Workspace/bangbang/server
git add apps/login/src/site/origin.ts apps/login/src/site/origin.spec.ts
git commit -m "feat(site): allow guide site CORS on /api/register endpoints"
```

---

### Task 2: Mở rộng API Client & Pure Auth Validation (`bangbang-guide`)

**Files:**
- Modify: `lib/site-client.ts`
- Create: `lib/auth-validation.ts`
- Create: `lib/auth-validation.test.ts`

**Interfaces:**
- Produces in `lib/site-client.ts`:
  - `SiteApiError` có thêm `readonly renew?: boolean`
  - `export interface RegisterCaptcha { id: string; png: string; regcode: boolean }`
  - `export interface RegisterResult { username: string }`
  - `export async function registerApi<T>(path: string, body?: unknown): Promise<T>` (gọi `${GAME_URL}/api/register${path ? `/${path}` : ""}`, ném `SiteApiError` giữ đủ `code`, `message`, `siteKey`, `renew`)
- Produces in `lib/auth-validation.ts`:
  - `normalizeUsername(raw: string): string`
  - `normalizeRegCode(raw: string): string`
  - `validateUsername(raw: string): string | null`
  - `validatePassword(password: string, username: string): string | null`
  - `validateConfirmPassword(password: string, confirm: string): string | null`
  - `validateRegCode(raw: string, required: boolean): string | null`
  - `validateCaptcha(raw: string): string | null`
  - `safeNextPath(raw: string | null | undefined, fallback?: string): string`

- [ ] **Step 1: Viết unit test trong `lib/auth-validation.test.ts`**

Dùng `node:test` và `node:assert/strict` kiểm tra:
- `validateUsername`: hợp lệ (`player_01`, `abcd`), lỗi quá ngắn (`abc`), ký tự lạ (`a-b`, `a b`), tự trim + lowercase.
- `validatePassword`: hợp lệ (`secret1`), lỗi `< 6` ký tự, `> 64` ký tự, trùng `username` không phân biệt hoa thường (`Player01` vs `player01`).
- `validateConfirmPassword`: khớp → `null`, khác → thông báo lỗi tiếng Việt.
- `validateRegCode`: khi `required = false` luôn `null`; khi `required = true` chấp nhận `abcd-1234` (sau uppercase), từ chối chuỗi quá ngắn `< 6` hoặc có ký tự lạ.
- `validateCaptcha`: chấp nhận đúng 4 chữ số (`0429`), từ chối 3 số hoặc có chữ cái.
- `safeNextPath`: chấp nhận `/diem-danh`, `/bao-loi?tab=1`; từ chối `//evil.com`, `https://evil.com`, `/\evil.com`, `javascript:alert(1)`, `""`, `null` → trả về fallback `/`.

- [ ] **Step 2: Chạy test xác nhận thất bại**

Run: `node --test lib/auth-validation.test.ts`
Expected: FAIL do `lib/auth-validation.ts` chưa tồn tại.

- [ ] **Step 3: Tạo `lib/auth-validation.ts` và cập nhật `lib/site-client.ts`**

- Cài đặt các hàm pure trong `lib/auth-validation.ts` với thông báo lỗi tiếng Việt khớp quy tắc server.
- Trong `lib/site-client.ts`: thêm `readonly renew?: boolean` vào `SiteApiError` (đọc `Boolean(data?.renew)`), tách helper nội bộ `gameFetch<T>(url: string, body?: unknown)` dùng chung cho `siteApi` và `registerApi`.

- [ ] **Step 4: Chạy test & typecheck**

Run: `node --test lib/auth-validation.test.ts && npx tsc --noEmit`
Expected: PASS tất cả test và 0 lỗi TypeScript.

- [ ] **Step 5: Commit**

```bash
git add lib/site-client.ts lib/auth-validation.ts lib/auth-validation.test.ts
git commit -m "feat(auth): add register API client and pure auth validation helpers"
```

---

### Task 3: Shared Production UI/UX Auth Forms (`LoginForm`, `RegisterForm`, `AuthPanel`)

**Files:**
- Create: `components/auth/login-form.tsx`
- Create: `components/auth/register-form.tsx`
- Create: `components/auth/auth-panel.tsx`

**Interfaces:**
- Consumes: `siteApi`, `registerApi`, `SiteApiError`, `errorText`, `Me`, `RegisterCaptcha`, `RegisterResult` từ `@/lib/site-client`; `askTurnstile` từ `@/lib/turnstile`; validation helpers từ `@/lib/auth-validation`; `GAME_URL` từ `@/data/game-content`; `FIELD`, `PRIMARY`, `SECONDARY` từ `@/components/form-styles`; `useSound` từ `@/components/sound-provider`.
- Produces in `components/auth/auth-panel.tsx`:
  ```ts
  export type AuthMode = "login" | "register";
  export interface AuthPanelProps {
    mode: AuthMode;
    onModeChange: (mode: AuthMode) => void;
    onSignedIn: (me: Me) => void;
    reason?: string;
    initialUsername?: string;
  }
  export function AuthPanel(props: AuthPanelProps): JSX.Element
  ```

- [ ] **Step 1: Tạo `components/auth/login-form.tsx`**

Cài đặt `LoginForm`:
- Props: `{ onSignedIn: (me: Me) => void; onSwitchToRegister: () => void; initialUsername?: string }`.
- Input `Tài khoản game` (icon `User`, `autoComplete="username"`, `autoCapitalize="none"`, `spellCheck={false}`) và `Mật khẩu` (icon `Lock`, nút bật/tắt `Eye`/`EyeOff` có `aria-label`, `autoComplete="current-password"`).
- Gửi `siteApi<Me>("login", { username, password })`; nếu `SiteApiError` có `siteKey` thì gọi `askTurnstile(checkRef.current, err.siteKey)` rồi gửi lại kèm `turnstile`.
- Nếu `err.code === "NO_CHARACTER"`: hiển thị callout nổi bật (viền `border-gold/40 bg-gold/10`) kèm nút link `GAME_URL` ("Vào game tạo nhân vật", mở tab mới).
- Dòng cam kết bảo mật (mật khẩu gửi thẳng tới máy chủ game, không lưu), trạng thái loading với spinner (`Loader2`), guard `mountedRef` tránh setState sau unmount.

- [ ] **Step 2: Tạo `components/auth/register-form.tsx`**

Cài đặt `RegisterForm`:
- Props: `{ onSwitchToLogin: (prefillUsername?: string) => void }`.
- Tự động gọi `registerApi<RegisterCaptcha>("captcha")` khi mount; hiển thị skeleton khi tải và nút `RefreshCw` để đổi ảnh captcha (`image-rendering: pixelated` trên nền sáng bo góc).
- Các trường:
  - `Tên tài khoản`: validate realtime sau blur/submit với `validateUsername`, gợi ý `4–20 ký tự: a–z, 0–9, _`.
  - `Mật khẩu`: nút ẩn/hiện, `autoComplete="new-password"`, checklist gọn 2 điều kiện (`6–64 ký tự`, `Khác tên tài khoản`) đổi màu xanh khi đạt.
  - `Nhập lại mật khẩu`: nút ẩn/hiện, kiểm tra khớp realtime với `validateConfirmPassword`.
  - `Mã đăng ký` *(chỉ render khi `captcha?.regcode === true`)*: tự uppercase, gợi ý `XXXX-XXXX-XXXX`, auto-focus khi lỗi `REG_CODE_INVALID` / `REG_CODE_EXPIRED` / `REG_CODE_FULL`.
  - `Mã xác nhận`: input 4 số (`inputMode="numeric"`, `maxLength={4}`, `autoComplete="off"`) cạnh ảnh captcha.
- Luồng submit:
  - Chạy validate client trước khi gọi API.
  - Gửi `registerApi<RegisterResult>("", { username, password, captchaId, captcha, ...(regcode ? { regCode } : {}) })`.
  - Nếu lỗi `SiteApiError` có `siteKey` (`TURNSTILE`): gọi `askTurnstile()` và gửi lại **giữ nguyên `captchaId` và `captcha`** (không gọi lại captcha).
  - Nếu lỗi có `renew === true`: gọi lại captcha mới, xóa giá trị ô captcha; nếu `code === "CAPTCHA"` thì focus vào ô captcha.
- Màn hình thành công (`registeredUsername !== null`):
  - Hiển thị biểu tượng `CheckCircle2`, tên tài khoản đã tạo, hướng dẫn 2 bước rõ ràng (vào game tạo nhân vật → quay lại đăng nhập).
  - Nút chính: `<a href={GAME_URL} target="_blank" rel="noopener noreferrer">` ("Vào game tạo nhân vật").
  - Nút phụ: "Sang đăng nhập" gọi `onSwitchToLogin(registeredUsername)`.

- [ ] **Step 3: Tạo `components/auth/auth-panel.tsx`**

Cài đặt `AuthPanel`:
- Segmented tablist `Đăng nhập` | `Đăng ký` (`role="tablist"`, `role="tab"`, `aria-selected`, hỗ trợ phím `ArrowLeft`/`ArrowRight`).
- Hiển thị banner `reason` (nếu có) phía trên form.
- Lưu `prefillUsername` nội bộ khi chuyển từ màn hình đăng ký thành công sang tab đăng nhập.
- Chuyển tab mượt bằng `AnimatePresence` + `m.div` (tôn trọng `useReducedMotion()`).

- [ ] **Step 4: Kiểm tra TypeScript & Lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: 0 lỗi TypeScript, 0 lỗi ESLint.

- [ ] **Step 5: Commit**

```bash
git add components/auth/login-form.tsx components/auth/register-form.tsx components/auth/auth-panel.tsx
git commit -m "feat(auth): build shared production LoginForm, RegisterForm, and AuthPanel"
```

---

### Task 4: Global `AuthProvider` & Accessible `AuthModal`

**Files:**
- Create: `components/auth/auth-modal.tsx`
- Create: `components/auth/auth-provider.tsx`
- Modify: `app/layout.tsx:78-96`

**Interfaces:**
- Consumes: `AuthPanel`, `AuthMode` từ `@/components/auth/auth-panel`; `siteApi`, `Me`, `OwnReview` từ `@/lib/site-client`; `useSound` từ `@/components/sound-provider`.
- Produces in `components/auth/auth-provider.tsx`:
  ```ts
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
  export function AuthProvider({ children }: { children: ReactNode }): JSX.Element
  export function useAuth(): AuthContextValue
  ```

- [ ] **Step 1: Tạo `components/auth/auth-modal.tsx`**

Cài đặt `AuthModal`:
- Props: `{ open: boolean; mode: AuthMode; reason?: string; onModeChange: (mode: AuthMode) => void; onSignedIn: (me: Me) => void; onClose: () => void }`.
- Render `<dialog>` native với `showModal()` khi `open === true` và `close()` khi `open === false` (tránh lỗi nếu dialog chưa open).
- Đóng khi bấm `Esc` (`onCancel` / `onClose`), click vùng backdrop (`e.target === dialogRef.current`), hoặc nút `X` góc trên phải.
- Layout: `m-auto w-[min(28rem,calc(100vw-2rem))] max-h-[90dvh] overflow-y-auto rounded-3xl border border-line bg-surface p-5 text-text shadow-2xl shadow-black/60 backdrop:bg-black/75 backdrop:backdrop-blur-sm sm:p-6`.
- Khi `open` là `false`, không mount `AuthPanel` (hoặc reset key khi mở lại) để form luôn sạch và tránh request dư thừa khi đóng modal.

- [ ] **Step 2: Tạo `components/auth/auth-provider.tsx`**

Cài đặt `AuthProvider` và `useAuth`:
- Khi mount: gọi `siteApi<Me>("me")` 1 lần; nếu `me.player` tồn tại → `status = "authenticated"`, ngược lại hoặc lỗi mạng → `status = "unauthenticated"`.
- `openAuth(mode = "login", options)`: lưu `onSuccessRef.current = options?.onSuccess`, mở `AuthModal` với `mode` và `reason`.
- Khi `AuthModal` báo `onSignedIn(me)`: cập nhật `me` & `status = "authenticated"`, đóng modal, sau đó gọi callback `onSuccessRef.current?.(me)` và xóa ref.
- `closeAuth()`: đóng modal và xóa `onSuccessRef.current` (ngăn callback chạy nhầm lần sau).
- `signOut()`: gọi `siteApi("logout", {})`, đặt `me = null`, `status = "unauthenticated"`.
- `handleSessionExpired(options)`: đặt `me = null`, `status = "unauthenticated"`, và mở `AuthModal("login", { reason: options?.reason ?? "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.", onSuccess: options?.onSuccess })`.

- [ ] **Step 3: Bọc `AuthProvider` trong `app/layout.tsx`**

Đặt `<AuthProvider>` bên trong `<SoundProvider>` bọc `<SiteHeader />`, `<div className="flex-1">{children}</div>`, và `<SiteFooter />`.

- [ ] **Step 4: Kiểm tra TypeScript & Lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: 0 lỗi TypeScript, 0 lỗi ESLint.

- [ ] **Step 5: Commit**

```bash
git add components/auth/auth-modal.tsx components/auth/auth-provider.tsx app/layout.tsx
git commit -m "feat(auth): add global AuthProvider and accessible AuthModal"
```

---

### Task 5: Dedicated Auth Pages (`/dang-nhap`, `/dang-ky`) + SEO & Sitemap

**Files:**
- Create: `components/auth/auth-page-shell.tsx`
- Create: `app/dang-nhap/page.tsx`
- Create: `app/dang-ky/page.tsx`
- Modify: `data/seo.ts`
- Modify: `app/sitemap.ts`

**Interfaces:**
- Consumes: `AuthPanel`, `AuthMode` từ `@/components/auth/auth-panel`; `useAuth` từ `@/components/auth/auth-provider`; `safeNextPath` từ `@/lib/auth-validation`; `buildPageMetadata`, `PAGE_METADATA` từ `@/data/seo`.
- Produces: Routes `/dang-nhap` và `/dang-ky` có đầy đủ metadata SEO, hỗ trợ `?next=` an toàn.

- [ ] **Step 1: Tạo `components/auth/auth-page-shell.tsx`**

Cài đặt `AuthPageShell({ initialMode }: { initialMode: AuthMode })`:
- Đọc `?next=` từ `useSearchParams()` (bọc trong `<Suspense>` ở page) và chuẩn hóa qua `safeNextPath(rawNext, "/")`.
- Khi chuyển tab trên trang riêng (`onModeChange`): gọi `router.replace(nextMode === "login" ? "/dang-nhap..." : "/dang-ky...")` giữ nguyên `?next=` nếu có.
- Khi đăng nhập thành công (`onSignedIn`): gọi `setSignedIn(me)` và `router.replace(nextPath)`.
- Nếu `status === "authenticated"` và có `player`:
  - Nếu `initialMode === "login"` và có `?next=` hợp lệ (khác `/`): tự động `router.replace(nextPath)`.
  - Ngược lại: hiển thị thẻ trạng thái *"Bạn đang đăng nhập với tên **{player.name}** (Cấp {player.level})"* kèm nút đi tới `/diem-danh`, `/bao-loi`, `/` và nút **Đăng xuất**.
- Bố cục: nền `bg-arcade-grid`, thẻ trung tâm `max-w-md` có logo BangBang Flash, tiêu đề, `AuthPanel`, và link quay lại trang chủ.

- [ ] **Step 2: Tạo `app/dang-nhap/page.tsx` và `app/dang-ky/page.tsx`**

Mỗi trang export `metadata = buildPageMetadata(PAGE_METADATA.login | PAGE_METADATA.register)` và render `<Suspense><AuthPageShell initialMode="login" | "register" /></Suspense>`.

- [ ] **Step 3: Cập nhật `data/seo.ts` và `app/sitemap.ts`**

- Thêm `login` (`/dang-nhap`) và `register` (`/dang-ky`) vào `PAGE_METADATA` trong `data/seo.ts`.
- Thêm 2 URL vào `app/sitemap.ts` (`changeFrequency: "monthly"`, `priority: 0.5`).

- [ ] **Step 4: Kiểm tra TypeScript, Lint & Build**

Run: `npx tsc --noEmit && npm run lint && npm run build`
Expected: Build thành công, thấy route `/dang-nhap` và `/dang-ky` trong output Next.js.

- [ ] **Step 5: Commit**

```bash
git add components/auth/auth-page-shell.tsx app/dang-nhap/page.tsx app/dang-ky/page.tsx data/seo.ts app/sitemap.ts
git commit -m "feat(auth): add dedicated /dang-nhap and /dang-ky pages with SEO"
```

---

### Task 6: Cập nhật `SiteHeader` hiển thị trạng thái tài khoản & nút Đăng nhập/Đăng ký

**Files:**
- Modify: `components/site-header.tsx`

**Interfaces:**
- Consumes: `useAuth` từ `@/components/auth/auth-provider`.

- [ ] **Step 1: Cập nhật khu vực hành động trên Desktop và Mobile trong `components/site-header.tsx`**

- Đọc `{ status, player, openAuth, signOut }` từ `useAuth()`.
- `status === "loading"`: hiển thị skeleton cố định kích thước (`h-9.5 w-24 rounded-xl bg-card/80 animate-pulse`) trên desktop để tránh CLS = 0.
- `status === "unauthenticated"`:
  - Desktop (`hidden sm:inline-flex`): nút **Đăng nhập** (viền `border-line bg-card`, gọi `openAuth("login")`) và nút **Đăng ký** gọn (`hidden xl:inline-flex` hoặc trong menu để không vỡ dòng ở `lg`, gọi `openAuth("register")`).
  - Mobile drawer: cặp nút **Đăng nhập** + **Đăng ký** đặt rõ ràng trong menu di động (bấm xong tự đóng mobile drawer và gọi `openAuth`).
- `status === "authenticated"` và có `player`:
  - Desktop: nút badge nhân vật (avatar chữ cái đầu trong vòng tròn `bg-cyan/20 text-cyan` + `player.name` cắt gọn `max-w-28 truncate` + `Lv.{player.level}`) mở popover/dropdown (đóng khi click ngoài hoặc nhấn `Esc`) gồm: tên & cấp, link nhanh `/diem-danh`, `/bao-loi`, và nút **Đăng xuất** (có trạng thái loading).
  - Mobile drawer: thẻ nhân vật (tên, cấp) + nút **Đăng xuất**.
- Giữ nút **Chơi Ngay** (`GAME_URL`) và nút bật/tắt âm thanh nguyên vẹn, không bị tràn hàng ở mọi breakpoint (`sm`, `md`, `lg`, `xl`).

- [ ] **Step 2: Kiểm tra TypeScript & Lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: 0 lỗi TypeScript, 0 lỗi ESLint.

- [ ] **Step 3: Commit**

```bash
git add components/site-header.tsx
git commit -m "feat(header): show live auth status, account menu, and modal triggers"
```

---

### Task 7: Di chuyển `/diem-danh`, `/bao-loi`, `ReviewForm` sang `useAuth()` & Xóa `GameLogin`

**Files:**
- Modify: `components/checkin/checkin-event.tsx`
- Modify: `components/bug/bug-report.tsx`
- Modify: `components/landing/review-form.tsx`
- Delete: `components/game-login.tsx`

**Interfaces:**
- Consumes: `useAuth` từ `@/components/auth/auth-provider`.

- [ ] **Step 1: Cập nhật `components/checkin/checkin-event.tsx`**

- Xóa import `GameLogin` và state `ready`/`player`/`signOut` cục bộ; dùng `{ status, player, openAuth, signOut, handleSessionExpired }` từ `useAuth()`.
- Tạo ngày `today` fallback theo múi giờ `Asia/Ho_Chi_Minh` (`YYYY-MM-DD`) khi `status === "unauthenticated"` để hiển thị **Lịch điểm danh ở chế độ xem trước** (không đánh dấu, tháng hiện tại) + danh sách mốc chuỗi ngày + banner mời đăng nhập + nút **"Đăng nhập để điểm danh"** gọi `openAuth("login", { reason: "Đăng nhập tài khoản game để điểm danh và nhận lượt quay thưởng." })`.
- Ở **Vòng quay may mắn**: khi `!player`, nút **"Đăng nhập để quay"** phải **bấm được** (`disabled={false}`), bấm vào gọi `openAuth("login", { reason: "Đăng nhập tài khoản game để quay vòng quay may mắn." })`.
- `useEffect` theo dõi `player`: khi `player` có giá trị thì gọi `siteApi<CheckinState>("checkin")`; khi `player` thành `null` thì xóa `state`.
- Khi bắt `SiteApiError` có `code === "SESSION"`: gọi `handleSessionExpired()`.

- [ ] **Step 2: Cập nhật `components/bug/bug-report.tsx`**

- Xóa import `GameLogin` và state `view`/`player`/`signOut` cục bộ; dùng `{ status, player, openAuth, signOut, handleSessionExpired }` từ `useAuth()`.
- Khi `status === "unauthenticated"`: **giữ nguyên toàn bộ form báo lỗi hiển thị** (PlacePicker, mô tả, ImagePicker) để người dùng xem và nhập nháp. Đặt thanh thông báo phía trên form (*"Bạn chưa đăng nhập — đăng nhập tài khoản game để gửi báo lỗi và nhận quà trong hòm thư"*) kèm nút **"Đăng nhập"**.
- Khi submit form lúc `!player`: không xóa nháp (`area`, `place`, `body`, `shots`), gọi `openAuth("login", { reason: "Đăng nhập để gửi báo cáo lỗi của bạn.", onSuccess: () => void submitReport() })` để sau khi đăng nhập xong gửi luôn báo cáo đang giữ trong nháp (dùng ref hoặc hàm tách sạch để đọc giá trị nháp mới nhất).
- `useEffect` theo dõi `player`: khi có `player` thì tải `siteApi<{ rows: OwnBug[] }>("bugs")`; khi `player === null` thì đặt `own = []`.
- Khi bắt `SESSION`: gọi `handleSessionExpired()` và giữ nguyên toàn bộ nháp.

- [ ] **Step 3: Cập nhật `components/landing/review-form.tsx`**

- Xóa import `GameLogin`, xóa view `"login"` nội bộ, xóa state `player`/`signOut` cục bộ; dùng `{ player, review, openAuth, signOut, refresh, handleSessionExpired }` từ `useAuth()`.
- Khi bấm **"Viết đánh giá ngay"**: không cần gọi `siteApi("me")` lại nếu `status !== "loading"`; nếu có `player` thì điền `review` (nếu chưa có nháp `stars`/`body`) và vào thẳng `write`; nếu chưa đăng nhập thì mở `choose`.
- Trong `choose`: bấm **"Tài khoản game"** → gọi `openAuth("login", { reason: "Đăng nhập để đánh giá được hiển thị ngay kèm huy chương Rank.", onSuccess: (me) => enterFromMe(me) })`.
- Trong `write` (chế độ ẩn danh): bấm **"Đăng nhập để hiện ngay"** → gọi `openAuth("login", { reason: "Đăng nhập để gắn huy chương Rank cho đánh giá này.", onSuccess: (me) => { /* giữ nguyên stars & body đang nhập */ } })`.
- Khi gửi đánh giá tài khoản game thành công: gọi `void refresh()` để đồng bộ `me.review` trong `AuthProvider`.
- Khi bắt `SESSION`: gọi `handleSessionExpired({ reason: "Phiên đăng nhập đã hết hạn, đăng nhập lại để gửi đánh giá." })` mà không xóa `stars`/`body`.

- [ ] **Step 4: Xóa `components/game-login.tsx` và kiểm tra toàn dự án**

- Xóa file `components/game-login.tsx`.
- Grep toàn repo xác nhận không còn tham chiếu `GameLogin` hoặc `game-login`.
- Run: `node --test lib/auth-validation.test.ts && npx tsc --noEmit && npm run lint && npm run build`
- Expected: 0 tham chiếu cũ, toàn bộ test + typecheck + lint + production build đều PASS.

- [ ] **Step 5: Commit**

```bash
git add components/checkin/checkin-event.tsx components/bug/bug-report.tsx components/landing/review-form.tsx
git rm components/game-login.tsx
git commit -m "feat(auth): migrate checkin, bug report, and reviews to AuthModal and remove GameLogin"
```
