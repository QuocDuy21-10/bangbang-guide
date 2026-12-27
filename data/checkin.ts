/** The first day of the event, UTC+7. Days before it were never open, so the calendar does not call them missed. */
export const CHECKIN_FROM = "2026-12-26";

/** Days in a row and the spins they add; the game server pays them (checkin-rules.ts there). */
export const STREAK_GOALS = [
  { days: 5, spins: 3 },
  { days: 15, spins: 7 },
  { days: 30, spins: 15 },
];

/** Spins for a review written under a game account, once; the game server pays them (checkin-rules.ts there). */
export const REVIEW_SPINS = 50;

export const JACKPOT = "xu";

/** The slices of the wheel, clockwise from the top. `key` is what the game server answers a spin with; `short` fits a slice. */
export const PRIZES = [
  { key: "xu", count: "999.999", name: "Xu", short: "Xu" },
  { key: "thep", count: "200", name: "Mảnh Thép", short: "Mảnh Thép" },
  { key: "huyen-vu", count: "Skin", name: "Huyền Vũ Tứ Linh", short: "Huyền Vũ" },
  {
    key: "golden-dog",
    count: "20",
    name: "Trứng Golden Dog",
    short: "Golden Dog",
  },
  { key: "bac", count: "1.000.000", name: "Bạc", short: "Bạc" },
  {
    key: "lang-kinh",
    count: "5",
    name: "Trứng Lăng Kính",
    short: "Lăng Kính",
  },
  { key: "hong-bao", count: "200", name: "Hồng Bảo", short: "Hồng Bảo" },
  { key: "hac-bach", count: "Skin", name: "Song Kiếm Hắc Bạch", short: "Hắc Bạch" },
  {
    key: "phuc-sinh",
    count: "1",
    name: "Trứng Phục sinh truyện tranh",
    short: "Phục sinh",
  },
  { key: "bong", count: "50", name: "Bóng Thần Bí", short: "Bóng Thần Bí" },
];

export const prizePicture = (key: string): string =>
  `/images/prizes/${key}.webp`;
