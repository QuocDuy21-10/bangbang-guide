# BangBang Flash Landing Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign `bangbang-guide` into a vibrant, animated, sound-interactive gaming landing page and multi-page documentation hub for BangBang Flash (`https://bangbangflash.io.vn`), featuring tank showcases, game activities, PWA mobile installation guides, and a clear Vietnamese educational/non-commercial legal disclaimer.

**Architecture:** Next.js 16 App Router with a shared `SiteHeader` (navigation to `/`, `/huong-dan-choi`, `/cai-dat-pwa`, `/phap-ly`, plus sound toggle and Play Now CTA), a zero-dependency Web Audio API sound engine (`SoundProvider`), `motion` (`framer-motion`) for scroll/hero/banner animations, and custom generated BangBang-inspired artwork in `public/images/`.

**Tech Stack:** Next.js 16.5.1, React 19.3.1, TypeScript 5, Tailwind CSS v4, `motion` (Framer Motion), `lucide-react`, Web Audio API.

## Global Constraints

- Primary game URL: `https://bangbangflash.io.vn` (replaces `bangbangflash.duydq.cloud`).
- Language & Tone: Friendly, accessible Vietnamese (`lang="vi"`).
- Legal posture: Strictly educational, non-commercial, 100% free (no top-up, no paid items, no trading), referencing Điều 25 Luật Sở hữu trí tuệ (sửa đổi 2022) and Nghị định 147/2024/NĐ-CP principles.
- Accessibility & Performance: Respect `prefers-reduced-motion`, unlock Web Audio API only on user gesture, provide mute toggle in header, and preserve existing PWA screenshots (`public/img/step-1.webp`..`step-4.webp`).

## Review Focus

- **Audio autoplay restrictions:** Clicking any button/card before AudioContext is resumed must safely resume AudioContext without throwing errors in Safari/iOS or Chrome.
- **Reduced motion:** Users with `prefers-reduced-motion: reduce` must see static/minimal transitions instead of continuous parallax/floating animations.
- **Mobile header & PWA usability:** On narrow mobile viewports (375px), the sticky header must collapse navigation cleanly into an accessible drawer/menu without overflowing or hiding the "Chơi Ngay" CTA.
- **Image fallbacks & sizing:** All generated banners and tank images must use explicit dimensions / `next/image` aspect-ratio containers so CLS stays 0.
- **Next.js `cacheComponents` compatibility:** Note `next.config.ts` has `cacheComponents: true`; all interactive client components (`SoundProvider`, animated sections, mobile menu) must be cleanly marked `"use client"` while keeping page metadata in Server Components.

---

### Task 1: Dependencies, Theme Tokens & Web Audio Sound Engine

**Files:**
- Modify: `package.json`
- Modify: `app/globals.css`
- Create: `lib/sound.ts`
- Create: `components/sound-provider.tsx`

**Interfaces:**
- Produces: `SoundProvider`, `useSound()` returning `{ enabled: boolean; toggle: () => void; playClick: () => void; playHover: () => void; playSelect: () => void; playLaunch: () => void }`

- [ ] **Step 1: Install animation and icon packages**
  Run: `npm install motion lucide-react`
  Expected: `motion` and `lucide-react` added to `package.json` dependencies.

- [ ] **Step 2: Update `app/globals.css` with gaming palette, keyframe animations, and reduced-motion guards**
  Define arcade-inspired dark/vibrant color tokens (deep navy-slate background `#0b1020`, electric cyan `#22d3ee`, fiery coral/red `#ff4d4d`, gold `#fbbf24`), subtle grid/glow utilities, and `@media (prefers-reduced-motion: reduce)` rules.

- [ ] **Step 3: Implement Web Audio synthesizer in `lib/sound.ts`**
  Create pure Web Audio API functions (`playClickSound`, `playHoverSound`, `playSelectSound`, `playLaunchSound`) using short oscillator envelopes (sine/triangle/square) with safe `window.AudioContext` checks and automatic `ctx.resume()` handling.

- [ ] **Step 4: Implement `components/sound-provider.tsx`**
  Wrap client state for `enabled` (persisted in `localStorage` under `bb_sound_enabled`, defaulting to `true`), expose `useSound()`, and provide a clean no-op fallback if called outside provider.

- [ ] **Step 5: Verify TypeScript & lint**
  Run: `npm run lint`
  Expected: 0 errors.

---

### Task 2: Visual Assets (Banners, Tank Art & Activity Scenes)

**Files:**
- Create: `public/images/hero-banner.png`
- Create: `public/images/banner-pvp.png`
- Create: `public/images/banner-boss.png`
- Create: `public/images/tank-iron.png`
- Create: `public/images/tank-thunder.png`
- Create: `public/images/tank-gundam.png`
- Create: `public/images/tank-panda.png`
- Create: `data/game-content.ts`

**Interfaces:**
- Produces: Typed arrays `TANKS`, `ACTIVITIES`, `FEATURES`, `CONTROLS_PC`, `CONTROLS_MOBILE`, `GAME_URL = "https://bangbangflash.io.vn"` in `data/game-content.ts`.

- [ ] **Step 1: Generate/source game artwork**
  *(Note: If the `bangbang` repository is added to workspace before execution, extract/reference real sprites and tank data from it; otherwise generate vibrant chibi-mecha tank & battleground artwork via `image-generator`.)*
  Save hero banner, 2 moving event/activity banners, and 4 stylized chibi tank illustrations into `public/images/`.

- [ ] **Step 2: Create `data/game-content.ts`**
  Populate structured Vietnamese data for:
  - 4+ signature Tanks (Tên, Vai trò: Sát thương / Đỡ đòn / Hỗ trợ, chỉ số HP/Dame/Tốc độ, mô tả 4 kỹ năng dễ hiểu).
  - Hoạt động nổi bật (Đấu trường PvP 1v1/2v2/5v5, Phó bản Săn Boss PvE, Chiến trường Bang hội & Sự kiện).
  - Chức năng trong game (Cường hóa & Tiến hóa Tank, Kho trang bị, Hệ thống Bang hội & Sư đồ, Hỗ trợ đa nền tảng Web & Mobile PWA).
  - Bảng hướng dẫn điều khiển PC & Mobile.

---

### Task 3: Shared Navigation Header, Footer & Root Layout

**Files:**
- Modify: `app/layout.tsx`
- Create: `components/site-header.tsx`
- Create: `components/site-footer.tsx`

**Interfaces:**
- Consumes: `useSound` from `components/sound-provider.tsx`, `GAME_URL` from `data/game-content.ts`
- Produces: `SiteHeader`, `SiteFooter`

- [ ] **Step 1: Build `components/site-header.tsx`**
  Sticky glassmorphic header with:
  - Brand logo (`/icon-192.png` + "BangBang Flash")
  - Desktop nav links: `Trang chủ` (`/`), `Hướng dẫn chơi` (`/huong-dan-choi`), `Cài trên điện thoại` (`/cai-dat-pwa`), `Pháp lý` (`/phap-ly`)
  - Sound On/Off toggle button with icon + accessible `aria-label`
  - Highlighted `Chơi Ngay` CTA button linking to `https://bangbangflash.io.vn` (triggers `playLaunch()`)
  - Responsive mobile menu drawer for small screens.

- [ ] **Step 2: Build `components/site-footer.tsx`**
  Clean footer with quick links to all 4 routes, `https://bangbangflash.io.vn`, and a concise 1-line educational/non-commercial notice.

- [ ] **Step 3: Update `app/layout.tsx`**
  Wrap `children` with `<SoundProvider>`, `<SiteHeader />`, `<SiteFooter />`, update metadata title/description for BangBang Flash landing page, and configure `viewport`.

- [ ] **Step 4: Verify build**
  Run: `npm run lint`
  Expected: 0 errors.

---

### Task 4: Animated Landing Page (`/`)

**Files:**
- Modify: `app/page.tsx`
- Create: `components/landing/hero-section.tsx`
- Create: `components/landing/banner-carousel.tsx`
- Create: `components/landing/tank-showcase.tsx`
- Create: `components/landing/how-to-play-preview.tsx`
- Create: `components/landing/activities-features.tsx`
- Create: `components/landing/legal-section.tsx`

**Interfaces:**
- Consumes: `data/game-content.ts`, `useSound`

- [ ] **Step 1: Build `HeroSection`**
  Full-width animated hero with floating tank artwork, glowing energy backdrop, friendly intro copy ("Huyền thoại bắn tăng tuổi thơ trở lại trên trình duyệt!"), primary CTA "Chơi Ngay" (`https://bangbangflash.io.vn`), and secondary CTA "Cài lên điện thoại (PWA)" (`/cai-dat-pwa`).

- [ ] **Step 2: Build `BannerCarousel`**
  Smooth animated/auto-advancing banner slider showcasing game modes (PvP Arena, Boss Raid, Tank Evolution) with pause-on-hover, previous/next buttons, and click sound effects.

- [ ] **Step 3: Build `TankShowcase`**
  Interactive tank selector & card grid: clicking a tank plays `playSelect()`, highlights its artwork, animates its stat bars (Tấn công / Phòng thủ / Tốc độ), and displays its 4 skills in plain, friendly language.

- [ ] **Step 4: Build `HowToPlayPreview` & `ActivitiesFeatures`**
  Visual 3-step quick start guide (Chọn Tank -> Vào Trận -> Tung Kỹ Năng) + link to `/huong-dan-choi`, followed by an animated grid of implemented Activities (PvP, PvE Boss, Bang hội) and Features (Cường hóa, Tiến hóa, Chơi Web/PWA).

- [ ] **Step 5: Build `LegalSection`**
  Clear, reassuring legal & educational notice card explaining:
  - Mục đích học tập & nghiên cứu lập trình web/game, hoàn toàn phi thương mại.
  - Không thu phí, không nạp thẻ, không mua bán vật phẩm hay quy đổi tiền thật.
  - Tham chiếu Điều 25 Luật Sở hữu trí tuệ (sửa đổi 2022) & nguyên tắc Nghị định 147/2024/NĐ-CP; link to `/phap-ly` for full details.

- [ ] **Step 6: Assemble `app/page.tsx`**
  Compose all landing sections cleanly with smooth scroll reveal animations.

---

### Task 5: Dedicated Sub-pages (`/cai-dat-pwa`, `/huong-dan-choi`, `/phap-ly`)

**Files:**
- Create: `app/cai-dat-pwa/page.tsx`
- Create: `app/huong-dan-choi/page.tsx`
- Create: `app/phap-ly/page.tsx`

**Interfaces:**
- Consumes: `data/game-content.ts`, existing `public/img/step-1.webp`..`step-4.webp`

- [ ] **Step 1: Create `app/cai-dat-pwa/page.tsx`**
  Migrate and enhance the iPhone Safari PWA installation guide (all 5 steps + `step-1.webp`..`step-4.webp` + FAQ accordion), updated with `https://bangbangflash.io.vn` and styled to match the new design, plus a concise tab/section for Android Chrome ("Cài đặt ứng dụng / Thêm vào màn hình chính").

- [ ] **Step 2: Create `app/huong-dan-choi/page.tsx`**
  Comprehensive, beginner-friendly gameplay manual: điều khiển trên máy tính (WASD/Mũi tên, Chuột, Q/E/R/Space), điều khiển cảm ứng trên điện thoại, giải thích các chỉ số & cách nâng cấp Tank, mẹo cho tân thủ.

- [ ] **Step 3: Create `app/phap-ly/page.tsx`**
  Full Vietnamese legal & educational statement page covering:
  - Mục đích dự án (học tập, nghiên cứu kỹ thuật, phi lợi nhuận).
  - Cam kết "3 Không" (Không thu phí, không nạp tiền, không mua bán/quy đổi).
  - Căn cứ tham khảo pháp luật Việt Nam (Điều 25 Luật Sở hữu trí tuệ 2005 sửa đổi 2022; nguyên tắc quản lý trò chơi điện tử tại Nghị định 147/2024/NĐ-CP).
  - Chính sách bản quyền & liên hệ gỡ bỏ nếu chủ sở hữu quyền yêu cầu.

---

### Task 6: Final Verification & Production Build Check

**Files:**
- Verify all modified/created files

- [ ] **Step 1: Run ESLint**
  Run: `npm run lint`
  Expected: 0 errors, 0 warnings.

- [ ] **Step 2: Run production build**
  Run: `npm run build`
  Expected: Next.js build succeeds cleanly for `/`, `/cai-dat-pwa`, `/huong-dan-choi`, `/phap-ly`.

- [ ] **Step 3: Manual/browser smoke check**
  Start dev server (`npm run dev`), verify sound toggle & click sounds, animations, responsive mobile header, and all internal/external links (`https://bangbangflash.io.vn`).
